import { apiRequest } from './api.js'

const SESSION_KEY = 'bu_auth_session'

/**
 * Signs in against the backend. Resolves to the session on success and
 * throws an ApiError (with a user-facing message) on failure.
 */
export async function login(username, password) {
  const data = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { username, password },
  })

  if (data?.status !== 'success' || !data.accessToken) {
    throw new Error(data?.message || 'Invalid credentials. Please check your username and password.')
  }

  const session = {
    userId: data.userId,
    role: data.role,
    employeeName: data.employeeName,
    accessToken: data.accessToken,
    expiresAt: Date.now() + data.expiresIn * 1000,
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY)
}

/** The signed-in session, or null when there is none or the token has expired. */
export function getSession() {
  let session
  try {
    session = JSON.parse(sessionStorage.getItem(SESSION_KEY))
  } catch {
    session = null
  }
  if (!session?.accessToken || Date.now() >= session.expiresAt) {
    if (session) logout()
    return null
  }
  return session
}

export function getAccessToken() {
  return getSession()?.accessToken ?? null
}
