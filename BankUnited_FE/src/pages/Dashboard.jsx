import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import brandArcs from '../assets/dashboard/brand-arcs.svg'
import tasksIcon from '../assets/dashboard/tasks.svg'
import pendingIcon from '../assets/dashboard/pending.svg'
import successIcon from '../assets/dashboard/activity-success.svg'
import profileIcon from '../assets/dashboard/activity-profile.svg'
import clockIcon from '../assets/dashboard/activity-clock.svg'
import { apiRequest, SessionExpiredError } from '../api.js'
import './Dashboard.css'

// Activities carry no type, so the icon is picked from the description.
function getActivityType(description) {
  const text = description.toLowerCase()
  if (text.includes('logged in')) return 'success'
  if (text.includes('profile')) return 'profile'
  return 'clock'
}

const ACTIVITY_ICONS = {
  success: successIcon,
  profile: profileIcon,
  clock: clockIcon,
}

function DashboardContent({ data }) {
  const {
    employeeName,
    department,
    role,
    lastLogin,
    totalTasks,
    pendingRequests,
    recentActivities = [],
  } = data

  return (
    <>
      <section className="dashboard__welcome">
        <img
          src={brandArcs}
          alt=""
          className="dashboard__welcome-arcs"
          width="310"
          height="150"
        />
        <h2 className="dashboard__welcome-title">Welcome, {employeeName}</h2>
        <dl className="dashboard__details">
          <div className="dashboard__detail dashboard__detail--department">
            <dt>Department</dt>
            <dd>{department}</dd>
          </div>
          <span className="dashboard__details-divider" aria-hidden="true" />
          <div className="dashboard__detail">
            <dt>Role</dt>
            <dd>{role}</dd>
          </div>
          <span className="dashboard__details-divider" aria-hidden="true" />
          <div className="dashboard__detail">
            <dt>Last login</dt>
            <dd>{lastLogin}</dd>
          </div>
        </dl>
      </section>

      <section className="dashboard__summary" aria-label="Work summary">
        <div className="dashboard__stat">
          <div>
            <p className="dashboard__stat-label">Total Tasks</p>
            <p className="dashboard__stat-value">{totalTasks}</p>
          </div>
          <span className="dashboard__stat-icon dashboard__stat-icon--tasks">
            <img src={tasksIcon} alt="" width="23" height="23" />
          </span>
        </div>
        <div className="dashboard__stat">
          <div>
            <p className="dashboard__stat-label">Pending Requests</p>
            <p className="dashboard__stat-value">{pendingRequests}</p>
          </div>
          <span className="dashboard__stat-icon dashboard__stat-icon--pending">
            <img src={pendingIcon} alt="" width="23" height="23" />
          </span>
        </div>
      </section>

      <section className="dashboard__activity">
        <h2 className="dashboard__activity-title">Recent Activity</h2>
        <ul className="dashboard__activity-list">
          {recentActivities.map((activity, index) => {
            const type = getActivityType(activity.description)
            return (
              <li
                // The API can repeat an entry, so the position is part of the key.
                key={`${index}-${activity.timestamp}`}
                className="dashboard__activity-item"
              >
                <span className={`dashboard__activity-icon dashboard__activity-icon--${type}`}>
                  <img src={ACTIVITY_ICONS[type]} alt="" width="16" height="16" />
                </span>
                <span className="dashboard__activity-text">{activity.description}</span>
                <time className="dashboard__activity-time">{activity.timestamp}</time>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}

function Dashboard() {
  const { endExpiredSession } = useOutletContext()
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      setData(await apiRequest('/api/v1/dashboard', { auth: true }))
      setStatus('ready')
    } catch (err) {
      if (err instanceof SessionExpiredError) {
        endExpiredSession()
        return
      }
      setLoadError(err.message)
      setStatus('error')
    }
  }, [endExpiredSession])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const retryLoad = () => {
    setStatus('loading')
    loadDashboard()
  }

  return (
    <>
      <div className="app__heading">
        <h1>Dashboard</h1>
        <p>Your tasks, requests, and recent account activity.</p>
      </div>

      {status === 'loading' && (
        <p className="app__status" role="status">
          Loading your dashboard…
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
      {status === 'ready' && <DashboardContent data={data} />}
    </>
  )
}

export default Dashboard
