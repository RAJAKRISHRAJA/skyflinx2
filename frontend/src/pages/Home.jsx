import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import client from '../api/client.js'
import MasonryGrid from '../components/MasonryGrid.jsx'
import CategoryFilter from '../components/CategoryFilter.jsx'

export default function Home() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  const [recipes, setRecipes] = useState([])
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client.get('/categories/').then(({ data }) => setCategories(data))
  }, [])

  const load = useCallback(() => {
    setLoading(true)
    const qs = {}
    if (q) qs.search = q
    if (category) qs.category = category
    if (difficulty) qs.difficulty = difficulty
    client.get('/recipes/', { params: qs })
      .then(({ data }) => setRecipes(data.results ?? data))
      .finally(() => setLoading(false))
  }, [q, category, difficulty])

  useEffect(() => { load() }, [load])

  return (
    <div>
      {!q && (
        <section className="mb-8 pt-2 pb-8 border-b border-ink/10">
          <p className="tag-pill text-xs uppercase tracking-widest text-clay/80 mb-2">A pantry, shared</p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium leading-[1.05] max-w-2xl">
            Recipes worth <span className="text-rust">saving</span>, cooked by people you'd invite to dinner.
          </h1>
        </section>
      )}

      {q && (
        <p className="mb-4 text-sm text-ink/60">
          Results for <span className="font-medium text-ink">"{q}"</span>
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
        <CategoryFilter categories={categories} active={category} onChange={setCategory} />
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="sm:ml-auto shrink-0 bg-white ring-1 ring-ink/10 rounded-full px-4 py-1.5 text-sm text-ink/70 focus-ring"
        >
          <option value="">Any difficulty</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {loading ? (
        <div className="py-24 text-center text-ink/50 font-display text-lg">Setting the table…</div>
      ) : (
        <MasonryGrid recipes={recipes} emptyLabel="No recipes match yet — be the first to post one." />
      )}
    </div>
  )
}
