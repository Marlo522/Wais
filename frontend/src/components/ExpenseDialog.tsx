import { useEffect, useRef, type ReactNode } from 'react'

export function ExpenseDialog({ title, busy, close, children }: {
  title: string, busy: boolean, close: () => void, children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={dialog} aria-labelledby="dialog-title" className="expense-dialog"
    onCancel={event => { event.preventDefault(); if (!busy) close() }}>
    <h2 id="dialog-title">{title}</h2>{children}
  </dialog>
}
