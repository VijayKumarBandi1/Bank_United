// Dummy profile API until the backend provides one.
// Data lives in memory, so edits last until the page is reloaded.
// To switch to the real API, replace these two functions with apiRequest calls
// (e.g. GET /api/v1/profile and PUT /api/v1/profile) — the pages won't change.

const NETWORK_DELAY_MS = 400

let profile = {
  userId: '123',
  employeeId: 'EMP-1001',
  employeeName: 'John Smith',
  email: 'john.smith@bankunited.example',
  phone: '+1 305-555-0147',
  department: 'Retail Banking',
  role: 'Business Analyst',
  officeLocation: 'Miami Lakes HQ - Floor 4',
  manager: 'Sarah Johnson',
}

const EDITABLE_FIELDS = ['employeeName', 'email', 'department', 'officeLocation', 'manager']

const delay = () => new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY_MS))

export async function getProfile() {
  await delay()
  return { ...profile }
}

export async function updateProfile(changes) {
  await delay()
  const updates = Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => field in changes).map((field) => [field, changes[field]]),
  )
  profile = { ...profile, ...updates }
  return { ...profile }
}
