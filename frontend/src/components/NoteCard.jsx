import { useState } from 'react'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export default function NoteCard({ note, onEdit, onDelete }) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    if (!window.confirm(`Delete "${note.title}"?`)) {
      return
    }

    setError('')
    setDeleting(true)

    try {
      await onDelete(note.id)
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  return (
    <article className="flex flex-col rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
      <h2 className="break-words text-base font-semibold">{note.title}</h2>

      {note.content && (
        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-neutral-700">
          {note.content}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3">
        <time dateTime={note.updated_at} className="text-xs text-neutral-400">
          {dateFormatter.format(new Date(note.updated_at))}
        </time>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onEdit(note)}
            disabled={deleting}
            className="rounded-md border border-neutral-300 px-3 py-1 text-xs font-medium hover:bg-neutral-100 disabled:opacity-50"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-md border border-black px-3 py-1 text-xs font-medium hover:bg-black hover:text-white disabled:opacity-50"
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs text-black">
          {error}
        </p>
      )}
    </article>
  )
}
