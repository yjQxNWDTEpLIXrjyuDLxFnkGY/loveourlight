import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ProjectionChart } from './ProjectionChart'
import { frequencies, project } from './project'
import type { ProjectionInput } from './project'
import './CompoundInterestPage.css'

const example: ProjectionInput = { initial: 1000, monthly: 100, years: 10, rate: 5, variance: 2, frequency: 12 }
const amounts = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const scientific = new Intl.NumberFormat(undefined, { notation: 'scientific', maximumFractionDigits: 3 })
const decimals = new Intl.NumberFormat(undefined, { maximumFractionDigits: 8 })

function readInputs(form: HTMLFormElement): ProjectionInput {
  const fields = new FormData(form)
  const value = (name: keyof ProjectionInput) => Number(fields.get(name) || NaN)
  return {
    initial: value('initial'), monthly: value('monthly'), years: value('years'),
    rate: value('rate'), variance: value('variance'), frequency: value('frequency'),
  }
}

function formatAmount(value: number) {
  if (Math.abs(value) >= 1e15) return scientific.format(value)
  return amounts.format(Math.abs(value) < 0.005 ? 0 : value)
}

function formatNumber(value: number) {
  const magnitude = Math.abs(value)
  return magnitude >= 1e9 || (magnitude > 0 && magnitude < 1e-8) ? scientific.format(value) : decimals.format(value)
}

type FieldName = Exclude<keyof ProjectionInput, 'frequency'>

function NumberField({ name, label, hint, unit, min, max }: {
  name: FieldName
  label: string
  hint?: string
  unit: string
  min?: number
  max?: number
}) {
  const id = `compound-${name}`
  const description = hint ? `${id}-unit ${id}-hint` : `${id}-unit`
  return (
    <div className="compound__field">
      <label htmlFor={id}>{label}</label>
      {hint && <p id={`${id}-hint`}>{hint}</p>}
      <div className="compound__input">
        <input id={id} name={name} type="number" step="any" min={min} max={max}
          required defaultValue={example[name]} aria-describedby={description} />
        <span id={`${id}-unit`}>{unit}</span>
      </div>
    </div>
  )
}

export function CompoundInterestPage() {
  const [projection, setProjection] = useState(() => project(example))
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState('')
  const appliedInputs = useRef(example)
  const resultTitle = useRef<HTMLHeadingElement>(null)
  const { end, rates, rows, showVariance } = projection

  function handleChange(event: FormEvent<HTMLFormElement>) {
    const inputs = readInputs(event.currentTarget)
    setDirty(Object.entries(appliedInputs.current).some(([name, value]) => inputs[name as keyof ProjectionInput] !== value))
    setError('')
  }

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const inputs = readInputs(event.currentTarget)
      setProjection(project(inputs))
      appliedInputs.current = inputs
      setDirty(false)
      setError('')
      resultTitle.current?.focus()
    } catch (cause) {
      if (!(cause instanceof RangeError)) throw cause
      setError(cause.message)
    }
  }

  return (
    <section className="compound" aria-labelledby="compound-title">
      <header className="compound__intro">
        <h1 id="compound-title" className="tool-heading">compound interest</h1>
        <p className="tool-description">keep your best interests in mind.</p>
      </header>

      <div className="compound__layout">
        <form className="compound__panel compound__form" onSubmit={calculate} onChange={handleChange}>
          <fieldset>
            <legend>your plan</legend>
            <NumberField name="initial" label="starting balance" unit="currency" min={0} />
            <NumberField name="monthly" label="monthly change" hint="use a positive amount to add money or a negative amount to withdraw." unit="currency" />
            <NumberField name="years" label="time horizon" hint="enter up to 100 years, including fractions." unit="years" min={0} max={100} />
          </fieldset>
          <fieldset>
            <legend>how it grows</legend>
            <NumberField name="rate" label="annual interest rate" unit="%" />
            <div className="compound__field">
              <label htmlFor="compound-frequency">compounding frequency</label>
              <select id="compound-frequency" name="frequency" defaultValue={example.frequency}>
                {frequencies.map(([value, label]) => <option key={value} value={value}>{label} ({value}× per year)</option>)}
              </select>
            </div>
            <NumberField name="variance" label="rate comparison" hint="compare rates this many percentage points above and below your estimate. use 0 for one rate." unit="points" min={0} />
          </fieldset>
          <div className="compound__actions" data-pending={dirty || undefined}>
            <p id="compound-status" className="compound__status" role="status">
              {dirty ? 'changes pending. select update projection to recalculate.' : ''}
            </p>
            <button
              className="soft-button soft-button--standalone compound__calculate"
              type="submit"
              aria-describedby={dirty ? 'compound-status' : undefined}
            >
              update projection
            </button>
            <p className="compound__error" role="alert">{error}</p>
          </div>
        </form>

        <section className="compound__panel compound__results" aria-labelledby="compound-results">
          <h2 id="compound-results" ref={resultTitle} tabIndex={-1}>projected balance</h2>
          <p className="compound__amount">{formatAmount(end.estimated)} <span>currency</span></p>
          <p className="compound__muted">after {formatNumber(end.year)} {end.year === 1 ? 'year' : 'years'} at {formatNumber(rates.estimated)}% annual interest</p>
          {dirty && <p className="compound__muted">showing your previous projection.</p>}

          <dl className="compound__totals">
            <div><dt>net invested</dt><dd>{formatAmount(end.invested)}</dd></div>
            <div><dt>net interest</dt><dd>{formatAmount(end.interest)}</dd></div>
          </dl>

          <figure className="compound__figure">
            <figcaption>balance over time</figcaption>
            <ProjectionChart {...projection} />
            {showVariance && (
              <dl className="compound__scenarios">
                <div><dt className="compound__low">lower rate · {formatNumber(rates.low)}%</dt><dd>{formatAmount(end.low)}</dd></div>
                <div><dt className="compound__estimated">estimated rate · {formatNumber(rates.estimated)}%</dt><dd>{formatAmount(end.estimated)}</dd></div>
                <div><dt className="compound__high">higher rate · {formatNumber(rates.high)}%</dt><dd>{formatAmount(end.high)}</dd></div>
              </dl>
            )}
          </figure>

          <details className="compound__details">
            <summary>year-by-year balances</summary>
            <div className="compound__table" tabIndex={0} role="region" aria-label="year-by-year balances table">
              <table>
                <caption className="sr-only">year-by-year balances in currency units</caption>
                <thead>
                  <tr>
                    <th scope="col">year</th><th scope="col">net invested</th>
                    {showVariance && <th scope="col">lower rate</th>}
                    <th scope="col">estimated</th>
                    {showVariance && <th scope="col">higher rate</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.year}>
                      <th scope="row">{formatNumber(row.year)}</th><td>{formatAmount(row.invested)}</td>
                      {showVariance && <td>{formatAmount(row.low)}</td>}
                      <td>{formatAmount(row.estimated)}</td>
                      {showVariance && <td>{formatAmount(row.high)}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <p className="compound__method">the projection applies monthly changes at month-end and spreads interest evenly over each compounding period. a negative balance is a shortfall that continues to compound at the same rate.</p>
        </section>
      </div>
    </section>
  )
}
