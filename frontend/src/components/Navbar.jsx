import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function IconHeart({ filled }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
      <path d="M12 21s-7.5-4.7-10-9.2C0.3 8.4 2 4.5 6 4c2.2-.3 4 .9 6 3 2-2.1 3.8-3.3 6-3 4 .5 5.7 4.4 4 7.8C19.5 16.3 12 21 12 21z" strokeLinejoin="round" />
    </svg>
  )
}
function IconPlus() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
function IconGrid() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  )
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')

  function handleSearch(e) {
    e.preventDefault()
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/')
  }

  return (
    <header className="sticky top-0 z-30 bg-parchment/95 backdrop-blur border-b border-ink/10">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <span className="w-8 h-8 rounded-full bg-rust text-parchment grid place-items-center font-display font-semibold text-lg">P</span>
          <span className="font-display font-semibold text-xl tracking-tight hidden sm:inline">Pantry</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="flex items-center gap-2 bg-white/70 border border-ink/10 rounded-full px-4 py-2 focus-within:border-rust/60 transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ink/50 shrink-0">
              <circle cx="11" cy="11" r="7" /><path d="m21 21-4.35-4.35" strokeLinecap="round" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search recipes, ingredients, tags…"
              className="bg-transparent outline-none w-full text-sm placeholder:text-ink/40 focus-ring"
            />
          </div>
        </form>

        <nav className="flex items-center gap-1 sm:gap-2 shrink-0">
          {user && (
            <>
              <Link to="/saved" title="Saved" className="p-2 rounded-full hover:bg-ink/5 text-ink/70 hover:text-rust transition-colors focus-ring">
                <IconHeart />
              </Link>
              <Link to="/mine" title="My recipes" className="p-2 rounded-full hover:bg-ink/5 text-ink/70 hover:text-forest transition-colors focus-ring">
                <IconGrid />
              </Link>
              <Link to="/upload" className="flex items-center gap-1.5 bg-rust text-parchment px-3.5 py-2 rounded-full text-sm font-medium hover:bg-clay transition-colors focus-ring">
                <IconPlus /> <span className="hidden sm:inline">Post recipe</span>
              </Link>
              <button
                onClick={() => { logout(); navigate('/') }}
                className="ml-1 w-9 h-9 rounded-full bg-forest text-parchment grid place-items-center text-sm font-medium hover:opacity-90 transition-opacity focus-ring"
                title={`Log out (${user.username})`}
              >
                {user.username.slice(0, 1).toUpperCase()}
              </button>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="px-3.5 py-2 rounded-full text-sm font-medium text-ink/80 hover:bg-ink/5 transition-colors focus-ring">Log in</Link>
              <Link to="/register" className="px-3.5 py-2 rounded-full text-sm font-medium bg-forest text-parchment hover:opacity-90 transition-opacity focus-ring">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
