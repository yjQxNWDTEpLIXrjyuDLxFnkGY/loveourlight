export const frequencies = [
  [365, 'daily'],
  [52, 'weekly'],
  [12, 'monthly'],
  [4, 'quarterly'],
  [2, 'semiannually'],
  [1, 'annually'],
] as const

export type ProjectionInput = {
  initial: number
  monthly: number
  years: number
  rate: number
  variance: number
  frequency: number
}

function balanceAt(initial: number, monthly: number, months: number, monthlyGrowth: number) {
  const deposits = Math.floor(months)
  const monthlyGain = Math.expm1(monthlyGrowth)
  if (monthlyGain === 0) return initial + deposits * monthly

  const principal = initial === 0 ? 0 : initial * Math.exp(monthlyGrowth * months)
  if (monthly === 0 || deposits === 0) return principal

  // Sum the month-end cash flows, then grow them over any remaining partial month.
  const cashFlows = monthly * (Math.expm1(monthlyGrowth * deposits) / monthlyGain)
  return principal + cashFlows * Math.exp(monthlyGrowth * (months - deposits))
}

export function project({ initial, monthly, years, rate, variance, frequency }: ProjectionInput) {
  if (![initial, monthly, years, rate, variance].every(Number.isFinite)) {
    throw new RangeError('enter a finite number in each field.')
  }
  if (initial < 0 || years < 0 || years > 100 || variance < 0) {
    throw new RangeError('use zero or more for the starting balance and rate comparison. choose a time horizon between 0 and 100 years.')
  }
  if (!frequencies.some(([value]) => value === frequency)) {
    throw new RangeError('choose a compounding frequency.')
  }

  const rates = { low: rate - variance, estimated: rate, high: rate + variance }
  if (!Object.values(rates).every(Number.isFinite) || rates.low <= -100 * frequency) {
    throw new RangeError('adjust the interest rate or comparison range so the rate per compounding period stays above −100%.')
  }
  const monthlyGrowth = (annualRate: number) => Math.log1p(annualRate / (100 * frequency)) * frequency / 12
  const low = monthlyGrowth(rates.low)
  const estimated = monthlyGrowth(rates.estimated)
  const high = monthlyGrowth(rates.high)
  const times = Array.from({ length: Math.floor(years) + 1 }, (_, year) => year)
  if (!Number.isInteger(years)) times.push(years)

  const rows = times.map((year) => {
    const months = year * 12
    const invested = initial + Math.floor(months) * monthly
    const estimatedBalance = balanceAt(initial, monthly, months, estimated)
    return {
      year,
      invested,
      estimated: estimatedBalance,
      low: balanceAt(initial, monthly, months, low),
      high: balanceAt(initial, monthly, months, high),
      interest: estimatedBalance - invested,
    }
  })

  if (rows.some((row) => !Object.values(row).every(Number.isFinite))) {
    throw new RangeError('the balance is too large to display. try a smaller amount, a lower rate, or a shorter time horizon.')
  }

  return { rows, end: rows[rows.length - 1], rates, showVariance: variance > 0 }
}
