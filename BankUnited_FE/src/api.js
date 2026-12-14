import { getAccessToken, logout } from './auth.js'

// Empty by default: in development, Vite proxies /api to the backend
// (see vite.config.js). Set VITE_API_BASE_URL for other environments.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export class SessionExpiredError extends ApiError {
  constructor() {
    super('Your session has expired. Please sign in again.', 401)
    this.name = 'SessionExpiredError'
  }
}

/**
 * Calls the backend and returns the parsed JSON body.
 * With `auth: true` the bearer token is attached, and a 401 ends the session.
 */
export async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  if (auth) {
    const token = getAccessToken()
    if (!token) throw new SessionExpiredError()
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Unable to reach the server. Please try again later.', 0)
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    if (auth && response.status === 401) {
      logout()
      throw new SessionExpiredError()
    }
    throw new ApiError(data?.message || 'Something went wrong. Please try again.', response.status)
  }

  return data
}
