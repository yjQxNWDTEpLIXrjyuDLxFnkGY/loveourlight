import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { ConfirmationDialog } from './ConfirmationDialog'
import './TextActions.css'

type Props = {
  inputId: string
  value: string
  update: (value: string) => void
  setNotice: (text: string) => void
}

export function TextActions({ inputId, value, update, setNotice }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => setNotice(''), [value, setNotice])
  const input = () => document.getElementById(inputId) as HTMLTextAreaElement | null
  async function paste() {
    const field = input()
    if (!field) return
    const { selectionStart: start, selectionEnd: end } = field
    try {
      const text = (await navigator.clipboard.readText()).replace(/\r\n?/g, '\n')
      if (!field.isConnected || field.value !== value || dialog.current?.open) return
      if (!text) {
        setNotice('there’s no text to paste.')
        return
      }
      setNotice('')
      flushSync(() => update(value.slice(0, start) + text + value.slice(end)))
      field.focus()
      field.setSelectionRange(start + text.length, start + text.length)
    } catch {
      field.focus()
      setNotice(
        window.matchMedia('(pointer: coarse)').matches
          ? 'touch and hold in the text box, then choose paste.'
          : /Mac/.test(navigator.platform)
            ? 'press ⌘ + V to paste.'
            : 'press Ctrl + V to paste.',
      )
    }
  }
  function clear() {
    setNotice('')
    update('')
    input()?.focus()
  }
  return (
    <div className="text-actions">
      <button type="button" className="soft-button" onClick={paste}>
        paste
      </button>
      {value && (
        <button
          type="button"
          className="soft-button"
          aria-haspopup="dialog"
          onClick={() => {
            setNotice('')
            dialog.current?.showModal()
          }}
        >
          clear
        </button>
      )}
      <ConfirmationDialog dialogRef={dialog} title="clear all text?"
        message="this will remove everything in the text box." confirmLabel="clear text" onConfirm={clear} />
    </div>
  )
}
