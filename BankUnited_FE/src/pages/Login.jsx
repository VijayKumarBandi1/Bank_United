import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/bankunited-logo.jpg'
import { login, logout } from '../auth.js'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  // A redirect from an expired session passes its message in the route state.
  const [error, setError] = useState(location.state?.message ?? '')
  const [submitting, setSubmitting] = useState(false)

  // The login page always asks for credentials: reaching it ends any session.
  useEffect(() => {
    logout()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    if (!username.trim() || !password) {
      setError('Please enter your username and password.')
      return
    }
    setError('')
    setSubmitting(true)

    try {
      await login(username.trim(), password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setPassword('')
      setError(
        err.status === 401
          ? 'Invalid credentials. Please check your username and password.'
          : err.message,
      )
      setSubmitting(false)
    }
  }

  const handleSsoSignIn = () => {
    // TODO: redirect to the SSO provider
    console.log('SSO sign in requested')
  }

  return (
    <main className="login">
      <div className="login__form-wrapper">
        <header className="login__header">
          <img
            className="login__logo"
            src={logo}
            alt="BankUnited"
            width="126"
            height="70"
          />
          <div className="login__welcome">
            <h1 className="login__title">Welcome back</h1>
            <p className="login__subtitle">Sign in to your BankUnited account.</p>
          </div>
        </header>

        <form
          className="login__form"
          onSubmit={handleSubmit}
          noValidate
          autoComplete="off"
        >
          <div className="login__fields">
            <div className="login__field">
              <label className="login__label" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                className="login__input"
                placeholder="Enter your username"
                autoComplete="off"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-invalid={Boolean(error) && !username.trim()}
              />
            </div>

            <div className="login__field">
              <label className="login__label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="login__input"
                placeholder="Enter your password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(error) && !password}
              />
            </div>

            {error && (
              <p className="login__error" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="login__actions">
            <button
              type="submit"
              className="login__button login__button--primary"
              disabled={submitting}
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>

            <div className="login__divider" role="separator">
              <span className="login__divider-line" />
              <span className="login__divider-text">or</span>
              <span className="login__divider-line" />
            </div>

            <button
              type="button"
              className="login__button login__button--secondary"
              onClick={handleSsoSignIn}
            >
              Sign in with SSO
            </button>
          </div>
        </form>

        <p className="login__help">
          <span>Need help?</span>
          <a className="login__help-link" href="#support">
            Contact support
          </a>
        </p>
      </div>
    </main>
  )
}

export default Login
