import { useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import MarkdownIt from 'markdown-it'
import { TextActions } from '../../components/TextActions'
import './MarkdownViewer.css'

const md = new MarkdownIt({ html: false })
// A pasted document has no base URL. Avoid loading remote resources or linking to local files.
md.renderer.rules.image = (tokens, index) => {
  const alt = md.utils.escapeHtml(tokens[index].content || 'image')
  return '<span class="md-image">[' + alt + ']</span>'
}
md.renderer.rules.link_open = (tokens, index, options, _env, renderer) => {
  const token = tokens[index]
  if (!/^(https?:\/\/|mailto:)/i.test(String(token.attrGet('href') ?? '') || '')) {
    token.attrs = null
  } else {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
  }
  return renderer.renderToken(tokens, index, options)
}

const example = `# The Cat

**Nala** is *the* cat of the store.

## Schedule

- sleep
- get treats
- startle customers
    - on Mondays...

---

## Don't Touch
Customers should usually not touch her.

> Unless, if she wants to be.
She doesn't give hints, you'll just have to know...

---

## Likes and Dislikes

| likes | dislikes |
| :--- | :--- |
| fish | strange fish |
| treats | loud noises |
| scratches | scratches |`

export function MarkdownViewer() {
  const [source, setSource] = useState('')
  const [status, setStatus] = useState('')
  const [notice, setNotice] = useState('')
  const input = useRef<HTMLTextAreaElement>(null)
  const output = useRef<HTMLElement>(null)
  const rendered = useMemo(() => md.render(source), [source])
  function update(text: string) {
    setSource(text)
    setStatus('')
  }

  async function copy() {
    const pane = output.current
    if (!pane) return
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([pane.innerHTML], { type: 'text/html' }),
          'text/plain': new Blob([pane.innerText], { type: 'text/plain' }),
        }),
      ])
      setStatus('copied')
    } catch {
      const selection = window.getSelection()
      selection?.selectAllChildren(pane)
      setStatus('use your device’s copy command')
    }
  }

  return (
    <div className="md-viewer">
      <header>
        <div>
          <h1 className="tool-heading">.md viewer</h1>
          <p className="tool-description">dress your text.</p>
        </div>
        {!source && (
          <button
            className="soft-button"
            onClick={() => {
              flushSync(() => update(example))
              const field = input.current
              if (field) {
                field.focus()
                field.setSelectionRange(0, example.length, 'backward')
                field.scrollTop = 0
              }
            }}
          >
            try an example
          </button>
        )}
      </header>
      <details className="md-help">
        <summary>what is .md?</summary>
        <p>
          <code>.md</code> is the file extension for Markdown, a way to format plain text with a few simple
          symbols.
        </p>
        <p>
          start a line with <code>#</code> and a space to make a heading. type <code>**hello**</code> for{' '}
          <strong>hello</strong> or <code>*hello*</code> for <em>hello</em>.
        </p>
        <a href="https://www.markdownguide.org/" target="_blank" rel="noopener noreferrer">
          explore the Markdown Guide ↗
        </a>
      </details>
      <div className="md-panes">
        <div className="md-pane">
          <div className="md-bar">
            <label htmlFor="md-source">markdown</label>
            <TextActions inputId="md-source" value={source} update={update} setNotice={setNotice} />
          </div>
          <div className="paste-note" id="md-notice" role="status">
            {notice}
          </div>
          <textarea
            id="md-source"
            aria-describedby="md-notice"
            ref={input}
            value={source}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="type or paste here…"
            onChange={(event) => update(event.target.value)}
          />
        </div>
        <div className="md-pane">
          <div className="md-bar">
            <span id="md-title">formatted text</span>
            {rendered && (
              <button className="soft-button" onClick={copy}>
                {status === 'copied' ? 'copied' : 'copy formatted'}
              </button>
            )}
          </div>
          <article
            className="md-reading"
            ref={output}
            aria-labelledby="md-title"
            tabIndex={0}
            dangerouslySetInnerHTML={{ __html: rendered }}
          />
        </div>
      </div>
      <div className="md-notes">
        <span role="status" className={status === 'copied' ? 'sr-only' : ''}>
          {status}
        </span>
      </div>
    </div>
  )
}
