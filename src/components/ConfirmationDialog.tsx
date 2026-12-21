import { useId, type RefObject } from 'react'
import './ConfirmationDialog.css'

type Props = {
  dialogRef: RefObject<HTMLDialogElement | null>
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
}

export function ConfirmationDialog({ dialogRef, title, message, confirmLabel, onConfirm }: Props) {
  const titleId = useId()
  const messageId = useId()

  return (
    <dialog className="confirmation-dialog" ref={dialogRef} aria-labelledby={titleId} aria-describedby={messageId}>
      <h2 id={titleId}>{title}</h2>
      <p id={messageId}>{message}</p>
      <div className="confirmation-dialog__actions">
        <button type="button" className="soft-button" onClick={() => dialogRef.current?.close()}>
          cancel
        </button>
        <button type="button" className="soft-button confirmation-dialog__confirm" onClick={() => {
          dialogRef.current?.close()
          onConfirm()
        }}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
