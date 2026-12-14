import { apiRequest } from './api.js'

// The fields the backend accepts on update, as in its PUT request body.
const UPDATE_FIELDS = [
  'employeeName',
  'email',
  'phone',
  'department',
  'role',
  'officeLocation',
  'manager',
]

export function getProfile() {
  return apiRequest('/api/v1/profile', { auth: true })
}

/**
 * Saves the profile with PUT. Pass the full profile (loaded values merged with
 * the edits): PUT replaces the record, so fields the form doesn't show, such as
 * phone and role, must be sent back unchanged.
 */
export function updateProfile(profile) {
  const body = Object.fromEntries(UPDATE_FIELDS.map((field) => [field, profile[field] ?? '']))
  return apiRequest('/api/v1/profile', { method: 'PUT', body, auth: true })
}
