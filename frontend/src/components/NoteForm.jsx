import { useState } from 'react'

const inputClass =
  'w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black'

export default function NoteForm({ note, onSubmit, onCancel }) {
  const isEditing = Boolean(note)
  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('Title is required.')
      return
    }

    setError('')
    setSaving(true)

    try {
      await onSubmit({ title: trimmedTitle, content: content.trim() === '' ? null : content })

      if (!isEditing) {
        setTitle('')
        setContent('')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
    >
      <input
        type="text"
        required
        maxLength={255}
        placeholder="Title"
        aria-label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className={`${inputClass} font-medium`}
      />
      <textarea
        rows={isEditing ? 6 : 4}
        placeholder="Write something… (optional)"
        aria-label="Content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className={`${inputClass} resize-y`}
      />

      {error && (
        <p role="alert" className="text-sm text-black">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-100 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add note'}
        </button>
      </div>
    </form>
  )
}
