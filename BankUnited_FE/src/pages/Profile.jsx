import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getProfile } from '../mocks/profileApi.js'
import { PROFILE_FIELDS } from '../profileFields.js'
import './Profile.css'

function Profile() {
  const location = useLocation()
  const [profile, setProfile] = useState(null)
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const justSaved = Boolean(location.state?.saved)

  const loadProfile = useCallback(async () => {
    try {
      setProfile(await getProfile())
      setStatus('ready')
    } catch (err) {
      setLoadError(err.message || 'Unable to load your profile.')
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const retryLoad = () => {
    setStatus('loading')
    loadProfile()
  }

  return (
    <>
      <div className="app__heading">
        <h1>Profile</h1>
        <p>View and manage your employee information.</p>
      </div>

      {justSaved && (
        <p className="profile__notice" role="status">
          Your profile has been updated.
        </p>
      )}

      {status === 'loading' && (
        <p className="app__status" role="status">
          Loading your profile…
        </p>
      )}
      {status === 'error' && (
        <div className="app__status app__status--error" role="alert">
          <p>{loadError}</p>
          <button type="button" className="app__retry" onClick={retryLoad}>
            Try again
          </button>
        </div>
      )}
      {status === 'ready' && (
        <section className="app__card profile__card">
          <div className="profile__card-header">
            <h2 className="profile__card-title">Employee details</h2>
            <Link to="/profile/edit" className="app__button app__button--primary profile__edit">
              Edit Profile
            </Link>
          </div>

          <dl className="profile__rows">
            {PROFILE_FIELDS.map(({ key, label }) => {
              const value = profile[key]?.trim()
              return (
                <div key={key} className="profile__row">
                  <dt>{label}</dt>
                  <dd className={value ? undefined : 'is-empty'}>{value || 'Not provided'}</dd>
                </div>
              )
            })}
          </dl>
        </section>
      )}
    </>
  )
}

export default Profile
