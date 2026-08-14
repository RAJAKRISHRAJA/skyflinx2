import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client.js'
import MasonryGrid from '../components/MasonryGrid.jsx'

export default function MyRecipes() {
  const [recipes, setRecipes] = useState(null)

  useEffect(() => {
    client.get('/recipes/mine/').then(({ data }) => setRecipes(data.results ?? data))
  }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-medium">Your recipes</h1>
        <Link to="/upload" className="bg-rust text-parchment px-4 py-2 rounded-full text-sm font-medium hover:bg-clay transition-colors">
          + Post recipe
        </Link>
      </div>
      {recipes === null ? (
        <p className="text-ink/50 font-display text-lg py-12 text-center">Loading…</p>
      ) : (
        <MasonryGrid recipes={recipes} emptyLabel="You haven't posted a recipe yet. Share your first one!" />
      )}
    </div>
  )
}
