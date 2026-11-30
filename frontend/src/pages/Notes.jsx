import { useEffect, useState } from 'react'
import { clearSession, createNote, deleteNote, getNotes, logout, updateNote } from '../api/notesApi.js'
import NoteCard from '../components/NoteCard.jsx'
import NoteForm from '../components/NoteForm.jsx'

export default function Notes({ user, onLogout }) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loggingOut, setLoggingOut] = useState(false)

  function handleAuthError(err) {
    if (err.status === 401) {
      clearSession()
      onLogout()
      return true
    }
    return false
  }

  useEffect(() => {
    let cancelled = false

    getNotes()
      .then((data) => {
        if (!cancelled) setNotes(data)
      })
      .catch((err) => {
        if (!cancelled && !handleAuthError(err)) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function withAuthCheck(action) {
    try {
      return await action()
    } catch (err) {
      if (!handleAuthError(err)) throw err
    }
  }

  async function handleCreate(values) {
    const note = await withAuthCheck(() => createNote(values))
    if (note) setNotes((current) => [note, ...current])
  }

  async function handleUpdate(id, values) {
    const updated = await withAuthCheck(() => updateNote(id, values))
    if (updated) {
      setNotes((current) => [updated, ...current.filter((note) => note.id !== id)])
      setEditingId(null)
    }
  }

  async function handleDelete(id) {
    await withAuthCheck(() => deleteNote(id))
    setNotes((current) => current.filter((note) => note.id !== id))
  }

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
    } catch {
      // The local session is cleared even if the token was already invalid.
    }
    clearSession()
    onLogout()
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <h1 className="text-xl font-bold tracking-tight">NoteWell</h1>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-neutral-500 sm:inline">
              {user?.name || user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100 disabled:opacity-50"
            >
              {loggingOut ? 'Logging out…' : 'Log out'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        <section aria-label="New note">
          <NoteForm onSubmit={handleCreate} />
        </section>

        <section aria-label="Your notes">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Your notes {!loading && `(${notes.length})`}
          </h2>

          {loading && <p className="text-sm text-neutral-500">Loading notes…</p>}

          {error && (
            <p role="alert" className="rounded-md border border-black bg-white px-3 py-2 text-sm">
              {error}
            </p>
          )}

          {!loading && !error && notes.length === 0 && (
            <p className="rounded-lg border border-dashed border-neutral-300 px-4 py-10 text-center text-sm text-neutral-500">
              No notes yet. Write your first one above.
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {notes.map((note) =>
              note.id === editingId ? (
                <NoteForm
                  key={note.id}
                  note={note}
                  onSubmit={(values) => handleUpdate(note.id, values)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <NoteCard
                  key={note.id}
                  note={note}
                  onEdit={(selected) => setEditingId(selected.id)}
                  onDelete={handleDelete}
                />
              ),
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
