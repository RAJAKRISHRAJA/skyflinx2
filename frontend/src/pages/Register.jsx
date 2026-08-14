import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '', display_name: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setError(err.response?.data ? Object.values(err.response.data).flat().join(' ') : 'Registration failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-10 animate-rise">
      <h1 className="font-display text-3xl font-medium mb-1">Join Pantry</h1>
      <p className="text-ink/60 text-sm mb-6">Create an account to post and save recipes.</p>
      {error && <p className="mb-4 text-sm text-rust bg-rust/10 rounded-lg px-4 py-2">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Display name</label>
          <input name="display_name" value={form.display_name} onChange={handleChange}
            className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Username</label>
          <input name="username" value={form.username} onChange={handleChange} required
            className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange}
            className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Password</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} required
            className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
        </div>
        <button disabled={busy} className="w-full bg-rust text-parchment px-4 py-2.5 rounded-full font-medium disabled:opacity-50 hover:bg-clay transition-colors">
          {busy ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
      <p className="text-sm text-ink/60 mt-5">Already have an account? <Link to="/login" className="text-rust underline">Log in</Link></p>
    </div>
  )
}
