import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import logo from '../assets/dashboard/header-logo.png'
import notificationsIcon from '../assets/dashboard/header-notifications.svg'
import accountIcon from '../assets/dashboard/header-profile.svg'
import chevronIcon from '../assets/dashboard/header-chevron.svg'
import navDashboardIcon from '../assets/dashboard/nav-dashboard.svg'
import navProfileIcon from '../assets/dashboard/nav-profile.svg'
import navLogoutIcon from '../assets/dashboard/nav-logout.svg'
import ConfirmModal from './ConfirmModal.jsx'
import { SessionExpiredError } from '../api.js'
import { getSession, logout } from '../auth.js'
import './AppLayout.css'

const navItemClass = ({ isActive }) => `app__nav-item${isActive ? ' is-active' : ''}`

/**
 * Signed-in page frame: header, sidebar and logout confirmation.
 * Pages render in <Outlet /> and get { endExpiredSession, setDisplayName }
 * through useOutletContext().
 */
function AppLayout() {
  const navigate = useNavigate()
  const [session] = useState(getSession)
  const [displayName, setDisplayName] = useState(session?.employeeName ?? '')
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const cancelLogout = useCallback(() => setShowLogoutConfirm(false), [])

  const confirmLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  const endExpiredSession = useCallback(() => {
    logout()
    navigate('/', {
      replace: true,
      state: { message: new SessionExpiredError().message },
    })
  }, [navigate])

  // Sign out when the access token runs out, even if the page sits idle.
  useEffect(() => {
    if (!session) return undefined
    const timer = setTimeout(endExpiredSession, Math.max(session.expiresAt - Date.now(), 0))
    return () => clearTimeout(timer)
  }, [session, endExpiredSession])

  return (
    <div className="app">
      <header className="app__topbar">
        <div className="app__brand">
          <img src={logo} alt="BankUnited" className="app__logo" width="66" height="44" />
          <span className="app__brand-divider" aria-hidden="true" />
          <span className="app__brand-name">Employee portal</span>
        </div>

        <div className="app__account">
          {/* TODO: open the notifications panel */}
          <button type="button" className="app__icon-button" aria-label="Notifications">
            <img src={notificationsIcon} alt="" width="20" height="20" />
          </button>
          {/* TODO: open the account menu */}
          <button type="button" className="app__profile-menu" aria-haspopup="menu">
            <span className="app__avatar">
              <img src={accountIcon} alt="" width="17" height="17" />
            </span>
            {displayName}
            <img src={chevronIcon} alt="" width="16" height="16" />
          </button>
        </div>
      </header>

      <div className="app__body">
        <aside className="app__sidebar">
          <nav className="app__nav" aria-label="Main">
            <NavLink to="/dashboard" className={navItemClass}>
              <img src={navDashboardIcon} alt="" width="20" height="20" />
              Dashboard
            </NavLink>
            <NavLink to="/profile" className={navItemClass}>
              <img src={navProfileIcon} alt="" width="20" height="20" />
              Profile
            </NavLink>
          </nav>

          <div className="app__session">
            <button
              type="button"
              className="app__nav-item"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <img src={navLogoutIcon} alt="" width="20" height="20" />
              Logout
            </button>
          </div>
        </aside>

        <main className="app__main">
          <Outlet context={{ endExpiredSession, setDisplayName }} />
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

export default AppLayout
