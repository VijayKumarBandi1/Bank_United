import { useState } from 'react'
import logo from '../assets/bankunited-logo.jpg'
import './Login.css'

function Login({ onSignIn, onSsoSignIn }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!username.trim() || !password) {
      setError('Please enter your username and password.')
      return
    }
    setError('')
    onSignIn?.({ username: username.trim(), password })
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

        <form className="login__form" onSubmit={handleSubmit} noValidate>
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
                autoComplete="username"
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
                autoComplete="current-password"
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
            <button type="submit" className="login__button login__button--primary">
              Sign In
            </button>

            <div className="login__divider" role="separator">
              <span className="login__divider-line" />
              <span className="login__divider-text">or</span>
              <span className="login__divider-line" />
            </div>

            <button
              type="button"
              className="login__button login__button--secondary"
              onClick={() => onSsoSignIn?.()}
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
