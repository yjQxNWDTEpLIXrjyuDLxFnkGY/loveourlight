const second = 1000
const minute = 60 * second
const hour = 60 * minute
export const day = 24 * hour

export const durationUnits = ['days', 'hours', 'minutes', 'seconds'] as const
export type Duration = Record<(typeof durationUnits)[number], string>

export function durationFields(milliseconds: number): Duration {
  const duration = Math.max(0, Math.ceil(milliseconds / second))
  return {
    days: String(Math.floor(duration / 86400)),
    hours: String(Math.floor(duration / 3600) % 24),
    minutes: String(Math.floor(duration / 60) % 60),
    seconds: String(duration % 60),
  }
}

export function formatDuration(milliseconds: number): string {
  const { days, hours, minutes, seconds } = durationFields(milliseconds)
  return [
    days !== '0' && `${days}d`,
    hours !== '0' && `${hours}h`,
    minutes !== '0' && `${minutes}m`,
    seconds !== '0' && `${seconds}s`,
  ].filter(Boolean).join(' ') || '0s'
}

export function windowDivisions(milliseconds: number) {
  if (milliseconds % second !== 0) return
  const fields = durationFields(milliseconds)
  const units = durationUnits.filter((unit) => fields[unit] !== '0')
  if (units.length !== 1) return

  const count = Number(fields[units[0]])
  if (count >= 2 && count <= 10) {
    return { count, unit: units[0].slice(0, -1) }
  }
}

export function readDuration(fields: Duration): number {
  if (durationUnits.some((unit) => !/^\d*$/.test(fields[unit]))) return NaN
  const duration = Number(fields.days) * day + Number(fields.hours) * hour +
    Number(fields.minutes) * minute + Number(fields.seconds) * second
  return Number.isSafeInteger(duration) ? duration : NaN
}

export function localDateField(timestamp: number): string {
  const date = new Date(timestamp)
  if (!Number.isFinite(date.getTime()) || date.getFullYear() < 1 || date.getFullYear() > 9999) return ''

  const year = String(date.getFullYear()).padStart(4, '0')
  const [month, day, hour, minute, second] = [
    date.getMonth() + 1, date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds(),
  ].map((part) => String(part).padStart(2, '0'))
  return `${year}-${month}-${day}T${hour}:${minute}:${second}`
}

export function readLocalDate(value: string): number {
  const timestamp = new Date(value).getTime()
  const canonical = localDateField(timestamp)
  // Native inputs omit the seconds component when it is zero.
  return canonical && (canonical === value || canonical === `${value}:00`) ? timestamp : NaN
}

export function usageTarget(windowLength: number, reset: number, now: number): number {
  const remaining = Math.min(windowLength, Math.max(0, reset - now))
  return ((windowLength - remaining) / windowLength) * 100
}
