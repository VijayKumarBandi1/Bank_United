import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import { SessionExpiredError } from '../api.js'
import { getProfile } from '../profileApi.js'
import { PROFILE_FIELDS } from '../profileFields.js'
import './Profile.css'

function Profile() {
  const location = useLocation()
  const { endExpiredSession, setDisplayName } = useOutletContext()
  // Coming from Edit Profile, the freshly fetched profile arrives in the route state.
  const [initialProfile] = useState(() => location.state?.profile ?? null)
  const [profile, setProfile] = useState(initialProfile)
  const [status, setStatus] = useState(initialProfile ? 'ready' : 'loading')
  const [loadError, setLoadError] = useState('')
  const justSaved = Boolean(location.state?.saved)

  const loadProfile = useCallback(async () => {
    try {
      const data = await getProfile()
      setProfile(data)
      setDisplayName(data.employeeName)
      setStatus('ready')
    } catch (err) {
      if (err instanceof SessionExpiredError) {
        endExpiredSession()
        return
      }
      setLoadError(err.message || 'Unable to load your profile.')
      setStatus('error')
    }
  }, [endExpiredSession, setDisplayName])

  useEffect(() => {
    if (!initialProfile) loadProfile()
  }, [initialProfile, loadProfile])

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
