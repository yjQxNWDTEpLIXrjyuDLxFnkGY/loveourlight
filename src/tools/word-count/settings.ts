export type WordCountSettings = {
  showWords: boolean
  showCharacters: boolean
  showCharactersNoSpaces: boolean
  showSentences: boolean
  showLines: boolean
  showParagraphs: boolean
}

export const DEFAULT_SETTINGS: WordCountSettings = {
  showWords: true,
  showCharacters: true,
  showCharactersNoSpaces: false,
  showSentences: true,
  showLines: false,
  showParagraphs: false,
}

const STORAGE_KEY = 'loveourlight.word-count.settings'

export function loadSettings(): WordCountSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_SETTINGS }
    const parsed = JSON.parse(raw) as Partial<WordCountSettings>
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(settings: WordCountSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

export const SETTING_LABELS: { key: keyof WordCountSettings; label: string }[] = [
  { key: 'showWords', label: 'words' },
  { key: 'showCharacters', label: 'characters' },
  { key: 'showCharactersNoSpaces', label: 'characters (no spaces)' },
  { key: 'showSentences', label: 'sentences' },
  { key: 'showLines', label: 'lines' },
  { key: 'showParagraphs', label: 'paragraphs' },
]
