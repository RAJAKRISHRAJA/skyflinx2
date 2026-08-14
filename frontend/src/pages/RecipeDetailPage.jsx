import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import client from '../api/client.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function RecipeDetailPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [recipe, setRecipe] = useState(null)
  const [comment, setComment] = useState('')
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState('')

  function load() {
    client.get(`/recipes/${slug}/`).then(({ data }) => setRecipe(data)).catch(() => setError('Recipe not found.'))
  }

  useEffect(() => { load() }, [slug])

  async function toggleSave() {
    if (!user) return navigate('/login')
    const { data } = await client.post(`/recipes/${slug}/save/`)
    setRecipe((r) => ({ ...r, is_saved: data.saved, save_count: data.save_count }))
  }

  async function submitComment(e) {
    e.preventDefault()
    if (!comment.trim()) return
    setPosting(true)
    try {
      await client.post(`/recipes/${slug}/comments/`, { body: comment })
      setComment('')
      load()
    } finally {
      setPosting(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this recipe? This cannot be undone.')) return
    await client.delete(`/recipes/${slug}/`)
    navigate('/mine')
  }

  if (error) return <p className="py-24 text-center font-display text-xl text-ink/60">{error}</p>
  if (!recipe) return <p className="py-24 text-center font-display text-xl text-ink/50">Setting the table…</p>

  const isOwner = user && recipe.author?.id === user.id

  return (
    <div className="max-w-5xl mx-auto animate-rise">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-rust mb-4 transition-colors">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Back to gallery
      </Link>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="rounded-2xl overflow-hidden ring-1 ring-ink/10 bg-white h-fit sticky top-24">
          <img src={recipe.image} alt={recipe.title} className="w-full h-auto object-cover" />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            {recipe.category && <span className="tag-pill text-xs uppercase tracking-wide text-clay/80">{recipe.category.name}</span>}
            <div className="flex items-center gap-2">
              {isOwner && (
                <>
                  <Link to={`/recipes/${recipe.slug}/edit`} className="text-xs px-3 py-1.5 rounded-full ring-1 ring-ink/15 hover:bg-ink/5 transition-colors">Edit</Link>
                  <button onClick={handleDelete} className="text-xs px-3 py-1.5 rounded-full ring-1 ring-rust/30 text-rust hover:bg-rust/5 transition-colors">Delete</button>
                </>
              )}
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-medium mt-2 leading-tight">{recipe.title}</h1>
          <p className="text-ink/60 mt-2">{recipe.description}</p>

          <div className="flex items-center gap-4 mt-4 text-sm text-ink/60">
            <span>By <span className="font-medium text-ink">{recipe.author?.display_name}</span></span>
            <span>·</span>
            <span>{recipe.cook_time_minutes} min</span>
            <span>·</span>
            <span>{recipe.servings} servings</span>
            <span>·</span>
            <span className="capitalize">{recipe.difficulty}</span>
          </div>

          <button
            onClick={toggleSave}
            className={`mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-colors focus-ring ${
              recipe.is_saved ? 'bg-rust text-parchment' : 'bg-forest text-parchment hover:opacity-90'
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={recipe.is_saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M12 21s-7.5-4.7-10-9.2C0.3 8.4 2 4.5 6 4c2.2-.3 4 .9 6 3 2-2.1 3.8-3.3 6-3 4 .5 5.7 4.4 4 7.8C19.5 16.3 12 21 12 21z" strokeLinejoin="round" />
            </svg>
            {recipe.is_saved ? 'Saved' : 'Save recipe'} · {recipe.save_count}
          </button>

          {recipe.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {recipe.tags.map((t) => (
                <span key={t.id} className="tag-pill text-[11px] bg-white ring-1 ring-ink/10 rounded-full px-2.5 py-1 text-ink/60">#{t.name}</span>
              ))}
            </div>
          )}

          <div className="mt-8">
            <h2 className="font-display text-lg font-medium mb-2.5">Ingredients</h2>
            <ul className="space-y-1.5">
              {recipe.ingredients_list.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-ink/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-moss mt-1.5 shrink-0" />{line}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <h2 className="font-display text-lg font-medium mb-2.5">Instructions</h2>
            <ol className="space-y-3">
              {recipe.instructions_list.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm text-ink/80">
                  <span className="font-display text-rust font-medium shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-10 pt-6 border-t border-ink/10">
            <h2 className="font-display text-lg font-medium mb-3">Comments ({recipe.comments?.length || 0})</h2>
            {user ? (
              <form onSubmit={submitComment} className="flex gap-2 mb-5">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share a tip or a substitution…"
                  className="flex-1 bg-white ring-1 ring-ink/10 rounded-full px-4 py-2 text-sm focus-ring outline-none"
                />
                <button disabled={posting} className="bg-forest text-parchment px-4 py-2 rounded-full text-sm font-medium disabled:opacity-50">
                  Post
                </button>
              </form>
            ) : (
              <p className="text-sm text-ink/50 mb-5"><Link to="/login" className="text-rust underline">Log in</Link> to leave a comment.</p>
            )}
            <div className="space-y-4">
              {recipe.comments?.map((c) => (
                <div key={c.id} className="text-sm">
                  <span className="font-medium">{c.author?.display_name}</span>
                  <span className="text-ink/40 ml-2 text-xs">{new Date(c.created_at).toLocaleDateString()}</span>
                  <p className="text-ink/70 mt-0.5">{c.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
