export const API_URL = import.meta.env.VITE_API_URL || ''

const TOKEN_KEY = 'notewell_token'
const USER_KEY = 'notewell_user'

export function getSession() {
  const token = localStorage.getItem(TOKEN_KEY)
  const rawUser = localStorage.getItem(USER_KEY)

  if (!token || !rawUser) {
    return null
  }

  try {
    return { token, user: JSON.parse(rawUser) }
  } catch {
    clearSession()
    return null
  }
}

export function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export async function request(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  const token = localStorage.getItem(TOKEN_KEY)

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(`${API_URL}/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (response.status === 204) {
    return null
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`)
    error.status = response.status
    error.errors = data?.errors
    throw error
  }

  return data
}

export function register({ name, email, password }) {
  return request('/auth/register', { method: 'POST', body: { name, email, password } })
}

export function login({ email, password }) {
  return request('/auth/login', { method: 'POST', body: { email, password } })
}

export function logout() {
  return request('/auth/logout', { method: 'POST' })
}

export function getNotes() {
  return request('/notes')
}

export function createNote({ title, content }) {
  return request('/notes', { method: 'POST', body: { title, content } })
}

export function updateNote(id, { title, content }) {
  return request(`/notes/${id}`, { method: 'PUT', body: { title, content } })
}

export function deleteNote(id) {
  return request(`/notes/${id}`, { method: 'DELETE' })
}
