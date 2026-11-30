import { useState } from 'react'
import { getSession } from './api/notesApi.js'
import Login from './pages/Login.jsx'
import Notes from './pages/Notes.jsx'

export default function App() {
  const [session, setSession] = useState(() => getSession())

  if (!session) {
    return <Login onLogin={setSession} />
  }

  return <Notes user={session.user} onLogout={() => setSession(null)} />
}
