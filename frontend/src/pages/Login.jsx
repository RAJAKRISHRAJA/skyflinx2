import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(username, password)
      navigate('/')
    } catch {
      setError('Incorrect username or password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-10 animate-rise">
      <h1 className="font-display text-3xl font-medium mb-1">Welcome back</h1>
      <p className="text-ink/60 text-sm mb-6">Log in to save and post recipes.</p>
      <p className="text-xs text-ink/40 mb-6">Demo account: <span className="font-mono">chef_demo</span> / <span className="font-mono">demopass123</span></p>
      {error && <p className="mb-4 text-sm text-rust bg-rust/10 rounded-lg px-4 py-2">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Username</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} required
            className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
            className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
        </div>
        <button disabled={busy} className="w-full bg-rust text-parchment px-4 py-2.5 rounded-full font-medium disabled:opacity-50 hover:bg-clay transition-colors">
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="text-sm text-ink/60 mt-5">No account? <Link to="/register" className="text-rust underline">Sign up</Link></p>
    </div>
  )
}
