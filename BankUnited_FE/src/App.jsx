import Login from './pages/Login.jsx'

function App() {
  const handleSignIn = ({ username }) => {
    // TODO: connect to the authentication API
    console.log('Sign in requested for', username)
  }

  const handleSsoSignIn = () => {
    // TODO: redirect to the SSO provider
    console.log('SSO sign in requested')
  }

  return <Login onSignIn={handleSignIn} onSsoSignIn={handleSsoSignIn} />
}

export default App
