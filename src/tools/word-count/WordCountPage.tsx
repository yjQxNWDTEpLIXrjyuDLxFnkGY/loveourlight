import { TextActions } from '../../components/TextActions'
import { useEffect, useId, useState } from 'react'
import { countText } from './count'
import {
  DEFAULT_SETTINGS,
  SETTING_LABELS,
  loadSettings,
  saveSettings,
  type WordCountSettings,
} from './settings'
import './WordCountPage.css'

export function WordCountPage() {
  const [notice, setNotice] = useState('')
  const [text, setText] = useState('')
  const [settings, setSettings] = useState<WordCountSettings>(DEFAULT_SETTINGS)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const panelId = useId()
  const counts = countText(text)

  useEffect(() => {
    setSettings(loadSettings())
  }, [])

  function updateSetting(key: keyof WordCountSettings, value: boolean) {
    setSettings((prev) => {
      const next = { ...prev, [key]: value }
      saveSettings(next)
      return next
    })
  }

  const stats: { label: string; value: number; visible: boolean }[] = [
    { label: 'words', value: counts.words, visible: settings.showWords },
    { label: 'characters', value: counts.characters, visible: settings.showCharacters },
    {
      label: 'no spaces',
      value: counts.charactersNoSpaces,
      visible: settings.showCharactersNoSpaces,
    },
    { label: 'sentences', value: counts.sentences, visible: settings.showSentences },
    { label: 'lines', value: counts.lines, visible: settings.showLines },
    { label: 'paragraphs', value: counts.paragraphs, visible: settings.showParagraphs },
  ]

  return (
    <div className="wc">
      <header className="wc__head">
        <div>
          <h1 className="tool-heading">word count</h1>
          <p className="tool-description">sometimes, it counts.</p>
        </div>
        <button
          type="button"
          className="soft-button"
          aria-expanded={settingsOpen}
          aria-controls={panelId}
          onClick={() => setSettingsOpen((o) => !o)}
        >
          settings
        </button>
        <TextActions inputId="wc-input" value={text} update={setText} setNotice={setNotice} />
      </header>

      {settingsOpen && (
        <fieldset id={panelId} className="wc__settings">
          <legend className="sr-only">visible counts</legend>
          {SETTING_LABELS.map(({ key, label }) => (
            <label key={key} className="wc__check">
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(e) => updateSetting(key, e.target.checked)}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      )}

      <label className="sr-only" htmlFor="wc-input">
        text to count
      </label>
      <div className="paste-note" id="wc-notice" role="status">{notice}</div>
      <textarea
        aria-describedby="wc-notice"
        id="wc-input"
        className="wc__input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="type or paste…"
        spellCheck
        autoFocus
      />

      <ul className="wc__stats" aria-live="polite">
        {stats
          .filter((s) => s.visible)
          .map((s) => (
            <li key={s.label} className="wc__stat">
              <span className="wc__stat-value">{s.value.toLocaleString()}</span>
              <span className="wc__stat-label">{s.label}</span>
            </li>
          ))}
      </ul>
    </div>
  )
}
