import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { SessionExpiredError } from '../api.js'
import { getProfile, updateProfile } from '../profileApi.js'
import { PROFILE_FIELDS } from '../profileFields.js'
import './Profile.css'

const PLACEHOLDERS = {
  employeeName: 'Enter employee name',
  email: 'Enter email address',
  department: 'Enter department',
  officeLocation: 'Enter office location',
  manager: 'Enter manager name',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values) {
  const errors = {}
  if (!values.employeeName.trim()) errors.employeeName = 'Employee name is required.'
  if (values.email.trim() && !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  return errors
}

function EditProfile() {
  const navigate = useNavigate()
  const { endExpiredSession, setDisplayName } = useOutletContext()
  const [original, setOriginal] = useState(null)
  const [values, setValues] = useState(null)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')

  const loadProfile = useCallback(async () => {
    try {
      const profile = await getProfile()
      setOriginal(profile)
      setValues(Object.fromEntries(PROFILE_FIELDS.map(({ key }) => [key, profile[key] ?? ''])))
      setStatus('ready')
    } catch (err) {
      if (err instanceof SessionExpiredError) {
        endExpiredSession()
        return
      }
      setMessage(err.message || 'Unable to load your profile.')
      setStatus('error')
    }
  }, [endExpiredSession])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleCancel = () => navigate('/profile')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (status === 'saving') return

    const validationErrors = validate(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setStatus('saving')
    setMessage('')
    try {
      const trimmed = Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, value.trim()]),
      )
      await updateProfile({ ...original, ...trimmed })
      // On success, read the profile back so the page shows what the server stored.
      const profile = await getProfile()
      setDisplayName(profile.employeeName)
      navigate('/profile', { state: { saved: true, profile } })
    } catch (err) {
      if (err instanceof SessionExpiredError) {
        endExpiredSession()
        return
      }
      setMessage(err.message || 'Unable to save your changes. Please try again.')
      setStatus('ready')
    }
  }

  return (
    <>
      <div className="app__heading">
        <h1>Edit Profile</h1>
        <p>Update your employee information.</p>
      </div>

      {status === 'loading' && (
        <p className="app__status" role="status">
          Loading your profile…
        </p>
      )}
      {status === 'error' && (
        <div className="app__status app__status--error" role="alert">
          <p>{message}</p>
          <button
            type="button"
            className="app__retry"
            onClick={() => {
              setStatus('loading')
              loadProfile()
            }}
          >
            Try again
          </button>
        </div>
      )}

      {(status === 'ready' || status === 'saving') && (
        <form className="app__card profile__card profile__card--form" onSubmit={handleSubmit} noValidate>
          <div className="profile__card-header">
            <h2 className="profile__card-title">Employee details</h2>
          </div>

          <div className="profile__fields">
            {PROFILE_FIELDS.map(({ key, label }) => (
              <div key={key} className="profile__field">
                <label className="profile__label" htmlFor={`profile-${key}`}>
                  {label}
                </label>
                <input
                  id={`profile-${key}`}
                  name={key}
                  type={key === 'email' ? 'email' : 'text'}
                  className="profile__input"
                  placeholder={PLACEHOLDERS[key]}
                  value={values[key]}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors[key])}
                  aria-describedby={errors[key] ? `profile-${key}-error` : undefined}
                />
                {errors[key] && (
                  <p id={`profile-${key}-error`} className="profile__field-error">
                    {errors[key]}
                  </p>
                )}
              </div>
            ))}
          </div>

          {message && (
            <p className="profile__form-error" role="alert">
              {message}
            </p>
          )}

          <div className="profile__actions">
            <button
              type="button"
              className="app__button app__button--secondary profile__cancel"
              onClick={handleCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="app__button app__button--primary profile__save"
              disabled={status === 'saving'}
            >
              {status === 'saving' ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      )}
    </>
  )
}

export default EditProfile
