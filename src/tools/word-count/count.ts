export type CountResult = {
  words: number
  characters: number
  charactersNoSpaces: number
  sentences: number
  lines: number
  paragraphs: number
}

const WORD_RE = /\S+/g
const SENTENCE_RE = /[^.!?…]+[.!?…]+|[^.!?…]+$/gu

export function countText(text: string): CountResult {
  if (!text) {
    return {
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      lines: 0,
      paragraphs: 0,
    }
  }

  const words = (text.match(WORD_RE) ?? []).length
  const characters = text.length
  const charactersNoSpaces = [...text].filter((ch) => !/\s/.test(ch)).length

  const stripped = text.trim()
  let sentences = 0
  let paragraphs = 0

  if (stripped) {
    sentences = (stripped.match(SENTENCE_RE) ?? []).filter((s) => s.trim()).length
    paragraphs = stripped.split(/\n\s*\n/).filter((p) => p.trim()).length
  }

  const lines =
    text === '' ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0)

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    lines,
    paragraphs,
  }
}
