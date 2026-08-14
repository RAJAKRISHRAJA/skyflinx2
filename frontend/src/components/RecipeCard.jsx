import { Link } from 'react-router-dom'
import { useState } from 'react'
import client from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

const DIFFICULTY_DOT = { easy: 'bg-moss', medium: 'bg-saffron', hard: 'bg-rust' }

export default function RecipeCard({ recipe, onToggleSave }) {
  const { user } = useAuth()
  const [saved, setSaved] = useState(recipe.is_saved)
  const [count, setCount] = useState(recipe.save_count)
  const [busy, setBusy] = useState(false)

  async function toggleSave(e) {
    e.preventDefault()
    e.stopPropagation()
    if (!user || busy) return
    setBusy(true)
    try {
      const { data } = await client.post(`/recipes/${recipe.slug}/save/`)
      setSaved(data.saved)
      setCount(data.save_count)
      onToggleSave?.(recipe.slug, data.saved)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Link
      to={`/recipes/${recipe.slug}`}
      className="masonry-item block group relative animate-rise"
    >
      <div className="relative rounded-2xl overflow-hidden bg-white shadow-sm ring-1 ring-ink/10 group-hover:shadow-md group-hover:-translate-y-0.5 transition-all duration-200">
        <div className="relative overflow-hidden">
          <img
            src={recipe.image}
            alt={recipe.title}
            loading="lazy"
            className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
          {/* corner fold — signature detail evoking a dog-eared recipe card */}
          <div className="card-fold group-hover:[border-color:transparent_#F4F2E9_transparent_transparent]" />
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-ink/70 backdrop-blur-sm text-parchment text-[11px] tag-pill px-2 py-1 rounded-md">
            <span className={`w-1.5 h-1.5 rounded-full ${DIFFICULTY_DOT[recipe.difficulty] || 'bg-moss'}`} />
            {recipe.cook_time_minutes}m
          </div>
          {user && (
            <button
              onClick={toggleSave}
              aria-pressed={saved}
              aria-label={saved ? 'Unsave recipe' : 'Save recipe'}
              className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full grid place-items-center transition-colors focus-ring ${
                saved ? 'bg-rust text-parchment' : 'bg-parchment/90 text-ink/70 hover:bg-parchment'
              }`}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                <path d="M12 21s-7.5-4.7-10-9.2C0.3 8.4 2 4.5 6 4c2.2-.3 4 .9 6 3 2-2.1 3.8-3.3 6-3 4 .5 5.7 4.4 4 7.8C19.5 16.3 12 21 12 21z" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
        <div className="p-3.5">
          {recipe.category && (
            <span className="tag-pill text-[10px] uppercase tracking-wide text-clay/80">{recipe.category.name}</span>
          )}
          <h3 className="font-display text-[15px] font-medium leading-snug mt-0.5 text-ink group-hover:text-rust transition-colors">
            {recipe.title}
          </h3>
          <div className="flex items-center justify-between mt-2 text-xs text-ink/50">
            <span>{recipe.author?.display_name}</span>
            <span className="tag-pill">{count} saved</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
