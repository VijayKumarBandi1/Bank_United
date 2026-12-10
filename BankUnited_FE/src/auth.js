import credentials from './json/credentials.json'

// Mock authentication against a local JSON file.
// Replace with a real API call before going to production: anything bundled
// into the front end is visible to every visitor.
const SESSION_KEY = 'bu_auth_user'

export function login(username, password) {
  const valid =
    username === credentials.userName && password === credentials.password
  if (valid) sessionStorage.setItem(SESSION_KEY, username)
  return valid
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY)
}

export function getCurrentUser() {
  return sessionStorage.getItem(SESSION_KEY)
}
