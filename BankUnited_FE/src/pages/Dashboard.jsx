import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/dashboard/header-logo.png'
import notificationsIcon from '../assets/dashboard/header-notifications.svg'
import accountIcon from '../assets/dashboard/header-profile.svg'
import chevronIcon from '../assets/dashboard/header-chevron.svg'
import navDashboardIcon from '../assets/dashboard/nav-dashboard.svg'
import navProfileIcon from '../assets/dashboard/nav-profile.svg'
import navLogoutIcon from '../assets/dashboard/nav-logout.svg'
import brandArcs from '../assets/dashboard/brand-arcs.svg'
import tasksIcon from '../assets/dashboard/tasks.svg'
import pendingIcon from '../assets/dashboard/pending.svg'
import successIcon from '../assets/dashboard/activity-success.svg'
import profileIcon from '../assets/dashboard/activity-profile.svg'
import clockIcon from '../assets/dashboard/activity-clock.svg'
import ConfirmModal from '../components/ConfirmModal.jsx'
import { apiRequest, SessionExpiredError } from '../api.js'
import { getSession, logout } from '../auth.js'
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
  const navigate = useNavigate()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const [session] = useState(getSession)
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')

  const cancelLogout = useCallback(() => setShowLogoutConfirm(false), [])

  const endExpiredSession = useCallback(() => {
    logout()
    navigate('/', {
      replace: true,
      state: { message: new SessionExpiredError().message },
    })
  }, [navigate])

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

  // Sign out when the access token runs out, even if the page sits idle.
  useEffect(() => {
    if (!session) return undefined
    const timer = setTimeout(endExpiredSession, Math.max(session.expiresAt - Date.now(), 0))
    return () => clearTimeout(timer)
  }, [session, endExpiredSession])

  const confirmLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="dashboard">
      <header className="dashboard__topbar">
        <div className="dashboard__brand">
          <img src={logo} alt="BankUnited" className="dashboard__logo" width="66" height="44" />
          <span className="dashboard__brand-divider" aria-hidden="true" />
          <span className="dashboard__brand-name">Employee portal</span>
        </div>

        <div className="dashboard__account">
          {/* TODO: open the notifications panel */}
          <button type="button" className="dashboard__icon-button" aria-label="Notifications">
            <img src={notificationsIcon} alt="" width="20" height="20" />
          </button>
          {/* TODO: open the account menu */}
          <button type="button" className="dashboard__profile-menu" aria-haspopup="menu">
            <span className="dashboard__avatar">
              <img src={accountIcon} alt="" width="17" height="17" />
            </span>
            {data?.employeeName ?? session?.employeeName}
            <img src={chevronIcon} alt="" width="16" height="16" />
          </button>
        </div>
      </header>

      <div className="dashboard__body">
        <aside className="dashboard__sidebar">
          <nav className="dashboard__nav" aria-label="Main">
            <Link to="/dashboard" className="dashboard__nav-item is-active" aria-current="page">
              <img src={navDashboardIcon} alt="" width="20" height="20" />
              Dashboard
            </Link>
            {/* TODO: point to the Profile page once it exists */}
            <button type="button" className="dashboard__nav-item">
              <img src={navProfileIcon} alt="" width="20" height="20" />
              Profile
            </button>
          </nav>

          <div className="dashboard__session">
            <button
              type="button"
              className="dashboard__nav-item"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <img src={navLogoutIcon} alt="" width="20" height="20" />
              Logout
            </button>
          </div>
        </aside>

        <main className="dashboard__main">
          <div className="dashboard__heading">
            <h1>Dashboard</h1>
            <p>Your tasks, requests, and recent account activity.</p>
          </div>

          {status === 'loading' && (
            <p className="dashboard__status" role="status">
              Loading your dashboard…
            </p>
          )}
          {status === 'error' && (
            <div className="dashboard__status dashboard__status--error" role="alert">
              <p>{loadError}</p>
              <button type="button" className="dashboard__retry" onClick={retryLoad}>
                Try again
              </button>
            </div>
          )}
          {status === 'ready' && <DashboardContent data={data} />}
        </main>
      </div>

      {showLogoutConfirm && (
        <ConfirmModal
          title="Log out"
          message="Are you sure you want to logout?"
          confirmLabel="Log out"
          onConfirm={confirmLogout}
          onCancel={cancelLogout}
        />
      )}
    </div>
  )
}

export default Dashboard
