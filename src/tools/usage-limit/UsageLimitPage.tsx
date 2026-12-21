import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ConfirmationDialog } from '../../components/ConfirmationDialog'
import { day, durationFields, durationUnits, formatDuration, localDateField, readDuration, readLocalDate, usageTarget, windowDivisions, type Duration } from './pace'
import './UsageLimitPage.css'

const percent = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 })
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' })
const storageKey = 'loveourlight.usage-limits'

type Highlight = 'used' | 'left'
type ResetInput = 'saved' | 'countdown' | 'date'
type Limit = { name: string; windowLength: number; reset: number; highlight?: Highlight }
type Pane = { id: string; limit?: Limit }

function loadPanes(): Pane[] {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return []
    const panes: Pane[] = JSON.parse(raw)
    return Array.isArray(panes) ? panes.filter((pane) =>
      typeof pane?.id === 'string' && typeof pane.limit?.name === 'string' &&
      Number.isSafeInteger(pane.limit.windowLength) && pane.limit.windowLength > 0 &&
      typeof pane.limit.reset === 'number' && Boolean(localDateField(pane.limit.reset)),
    ) : []
  } catch {
    return []
  }
}

function DurationFields({ label, values, onChange }: {
  label: string
  values: Duration
  onChange: (values: Duration) => void
}) {
  return (
    <fieldset className="usage-limit__duration">
      <legend>{label}</legend>
      <div>
        {durationUnits.map((unit) => (
          <label className="usage-limit__field" key={unit}>
            <span>{unit}</span>
            <input aria-label={`${label} in ${unit}`} inputMode="numeric" value={values[unit]}
              onChange={(event) => onChange({ ...values, [unit]: event.target.value })} />
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function ResetFields({ countdown, date, input, onCountdownChange, onDateChange, sourceId }: {
  countdown: Duration
  date: string
  input: ResetInput
  onCountdownChange: (values: Duration) => void
  onDateChange: (value: string) => void
  sourceId: string
}) {
  return (
    <fieldset className="usage-limit__reset">
      <legend>reset</legend>
      <div className="usage-limit__reset-fields">
        <div className={input !== 'countdown' ? 'usage-limit__derived' : undefined}>
          <DurationFields label="countdown" values={countdown} onChange={onCountdownChange} />
        </div>
        <label className={`usage-limit__field usage-limit__date${input === 'countdown' ? ' usage-limit__derived' : ''}`}>
          <span>date and time</span>
          <input type="datetime-local" step="1" value={date} onChange={(event) => onDateChange(event.target.value)} />
        </label>
        <p className="sr-only" role="status" id={sourceId}>
          {input === 'countdown' ? 'countdown starts when you save.' : 'save uses the date and time.'}
        </p>
      </div>
    </fieldset>
  )
}

function UsagePair({ limit, now }: { limit: Omit<Limit, 'name'>; now: number }) {
  const used = usageTarget(limit.windowLength, limit.reset, now)
  const tenthsUsed = Math.round(used * 10)
  const highlightRemaining = limit.highlight === 'left'
  const divisions = windowDivisions(limit.windowLength)
  const measure = highlightRemaining ? 'remaining' : 'used'
  const boundary = `${used}%`
  return (
    <div className="usage-pair">
      <h3>target by now</h3>
      <div className="usage-pair__values">
        <span><strong>{percent.format(tenthsUsed / 1000)}</strong> used</span>
        <span>remaining <strong>{percent.format((1000 - tenthsUsed) / 1000)}</strong></span>
      </div>
      <div className="usage-pair__track" aria-hidden="true">
        <div className="usage-pair__bar">
          <span className="usage-pair__segment" data-highlighted={highlightRemaining ? undefined : ''}
            style={{ width: boundary }} />
          <span className="usage-pair__segment usage-pair__segment--remaining"
            data-highlighted={highlightRemaining ? '' : undefined} />
        </div>
        <span className="usage-pair__now" style={{ insetInlineStart: boundary }} />
      </div>
      {divisions && (
        <ol className="usage-pair__divisions" role="list" aria-label={`end-of-${divisions.unit} targets`}>
          {Array.from({ length: divisions.count }, (_, index) => {
            const part = index + 1
            const usedAtEnd = Math.round((part / divisions.count) * 100)
            const target = highlightRemaining ? 100 - usedAtEnd : usedAtEnd
            return (
              <li key={part}>
                <span className="sr-only">end of {divisions.unit} {part}, </span>
                {percent.format(target / 100)}
                <span className="sr-only"> {measure}</span>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

function EditLimit({ limit, onSave, onCancel }: {
  limit?: Limit
  onSave: (limit: Limit) => void
  onCancel: () => void
}) {
  const [pausedAt] = useState(() => Math.floor(Date.now() / 1000) * 1000)
  const [name, setName] = useState(limit?.name ?? '')
  const [windowFields, setWindowFields] = useState(() => durationFields(limit?.windowLength ?? 7 * day))
  const [countdown, setCountdown] = useState(() => durationFields(limit ? limit.reset - pausedAt : 7 * day))
  const [date, setDate] = useState(() => localDateField(limit?.reset ?? pausedAt + 7 * day))
  const [resetInput, setResetInput] = useState<ResetInput>(limit ? 'saved' : 'countdown')
  const [highlight, setHighlight] = useState<Highlight>(limit?.highlight === 'left' ? 'left' : 'used')
  const [error, setError] = useState('')
  const resetSourceId = useId()
  const windowLength = readDuration(windowFields)
  const previewReset = resetAt(pausedAt)
  const expiredResetError = resetInput === 'countdown'
    ? 'enter a countdown greater than zero.'
    : 'the reset time has passed. enter a future date and time or a new countdown.'
  const displayedError = error || (previewReset <= pausedAt ? expiredResetError : '')

  function changeCountdown(fields: Duration) {
    setCountdown(fields)
    setDate(localDateField(pausedAt + readDuration(fields)))
    setResetInput('countdown')
  }

  function changeDate(value: string) {
    const timestamp = readLocalDate(value)
    setDate(value)
    setCountdown(Number.isFinite(timestamp) ? durationFields(timestamp - pausedAt) : {
      days: '', hours: '', minutes: '', seconds: '',
    })
    setResetInput('date')
  }

  function resetAt(now: number): number {
    if (resetInput === 'countdown') return now + readDuration(countdown)
    if (resetInput === 'date') return readLocalDate(date)
    return limit?.reset ?? NaN
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!Number.isFinite(windowLength) || windowLength <= 0) {
      setError('enter a usage time window greater than zero using whole numbers.')
      return
    }

    const now = Math.floor(Date.now() / 1000) * 1000
    const reset = resetAt(now)
    if (!localDateField(reset)) {
      setError('enter a valid countdown or a valid date and time in your local time zone.')
      return
    }
    if (reset <= now) {
      setError(expiredResetError)
      return
    }
    if (reset - now > windowLength) {
      setError('the countdown must fit within the usage time window.')
      return
    }

    onSave({ name: name.trim(), windowLength, reset, highlight })
  }

  return (
    <form className="usage-limit__fields" onSubmit={save} onChange={() => setError('')}>
      <label className="usage-limit__field usage-limit__name">
        <span>limit name</span>
        <input autoFocus value={name} placeholder="e.g. ChatGPT" onChange={(event) => setName(event.target.value)} />
      </label>
      <DurationFields label="usage time window" values={windowFields} onChange={setWindowFields} />
      <ResetFields countdown={countdown} date={date} input={resetInput} sourceId={resetSourceId}
        onCountdownChange={changeCountdown} onDateChange={changeDate} />
      {windowLength > 0 && previewReset > pausedAt && previewReset - pausedAt <= windowLength && (
        <UsagePair limit={{ windowLength, reset: previewReset, highlight }} now={pausedAt} />
      )}
      <fieldset className="usage-limit__highlight">
        <legend>highlight on the bar</legend>
        <label>
          <input type="radio" name="highlight" checked={highlight === 'used'} onChange={() => setHighlight('used')} />
          used
        </label>
        <label>
          <input type="radio" name="highlight" checked={highlight === 'left'} onChange={() => setHighlight('left')} />
          remaining
        </label>
      </fieldset>
      {displayedError && <p className="usage-limit__error" role="alert">{displayedError}</p>}
      <div className="usage-limit__actions">
        <button type="submit" className="soft-button usage-limit__save" aria-describedby={resetSourceId}>save limit</button>
        <button type="button" className="soft-button" onClick={onCancel}>cancel</button>
      </div>
    </form>
  )
}

function LimitPane({ pane, now, onSave, onRemove }: {
  pane: Pane
  now: number
  onSave: (limit: Limit) => void
  onRemove: () => void
}) {
  const titleId = useId()
  const deleteDialog = useRef<HTMLDialogElement>(null)
  const [editing, setEditing] = useState(!pane.limit)
  const { limit } = pane
  const name = limit ? limit.name || 'untitled limit' : 'new limit'
  const expired = limit && now >= limit.reset

  return (
    <article className="usage-limit__pane" aria-labelledby={titleId}>
      <header className="usage-limit__pane-header">
        <div>
          <h2 id={titleId}>{name}</h2>
          {!editing && limit && (
            <p className="usage-limit__window">
              {limit.windowLength === 7 * day ? 'weekly' : `${formatDuration(limit.windowLength)} window`}
            </p>
          )}
        </div>
        {editing && limit && <span>paused while editing</span>}
        {!editing && <button className="soft-button" onClick={() => setEditing(true)}>edit</button>}
      </header>
      {editing || !limit ? (
        <EditLimit limit={limit} onSave={(saved) => { onSave(saved); setEditing(false) }}
          onCancel={() => limit ? setEditing(false) : onRemove()} />
      ) : (
        <div className="usage-limit__summary">
          <dl className="usage-limit__reset-summary">
            <div>
              <dt>countdown</dt>
              <dd>{formatDuration(limit.reset - now)}</dd>
            </div>
            <div>
              <dt>{expired ? 'reset was at' : 'resets at'}</dt>
              <dd><time dateTime={new Date(limit.reset).toISOString()}>{dateTime.format(limit.reset)}</time></dd>
            </div>
          </dl>
          {expired ? (
            <p className="usage-pair usage-limit__error" role="status">
              reset time passed. edit this limit to set the next reset.
            </p>
          ) : (
            <UsagePair limit={limit} now={now} />
          )}
        </div>
      )}
      {editing && limit && (
        <>
          <button type="button" className="soft-button usage-limit__remove" aria-haspopup="dialog"
            onClick={() => deleteDialog.current?.showModal()}>delete limit</button>
          <ConfirmationDialog dialogRef={deleteDialog} title="delete this limit?"
            message={`this will remove “${name}” from your saved limits.`} confirmLabel="delete limit" onConfirm={onRemove} />
        </>
      )}
    </article>
  )
}

export function UsageLimitPage() {
  const [panes, setPanes] = useState(loadPanes)
  const [now, setNow] = useState(Date.now)
  const active = panes.some((pane) => pane.limit && pane.limit.reset > now)

  useEffect(() => {
    if (!active) return
    const refresh = () => setNow(Date.now())
    const timer = window.setInterval(refresh, 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [active])

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(panes.filter((pane) => pane.limit)))
    } catch {
      // Panes remain available for this visit when storage is unavailable.
    }
  }, [panes])

  function addLimit() {
    const id = crypto.randomUUID()
    setPanes((current) => [...current, { id }])
  }

  return (
    <section className="usage-limit" aria-labelledby="usage-limit-title">
      <header className="usage-limit__header">
        <div>
          <h1 className="tool-heading" id="usage-limit-title">usage limits</h1>
          <p className="tool-description">perhaps pace it a bit.</p>
        </div>
        <button className="soft-button soft-button--standalone" onClick={addLimit}>add limit</button>
      </header>
      {panes.length > 0 && (
        <div className="usage-limit__board">
          {panes.map((pane) => (
            <LimitPane key={pane.id} pane={pane} now={now}
              onSave={(limit) => {
                setNow(Date.now())
                setPanes((current) => current.map((item) => item.id === pane.id ? { ...item, limit } : item))
              }}
              onRemove={() => setPanes((current) => current.filter((item) => item.id !== pane.id))} />
          ))}
        </div>
      )}
    </section>
  )
}
