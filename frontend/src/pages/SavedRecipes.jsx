import { useEffect, useState } from 'react'
import client from '../api/client.js'
import MasonryGrid from '../components/MasonryGrid.jsx'

export default function SavedRecipes() {
  const [recipes, setRecipes] = useState(null)

  useEffect(() => {
    client.get('/recipes/saved/').then(({ data }) => setRecipes(data.results ?? data))
  }, [])

  return (
    <div>
      <h1 className="font-display text-3xl font-medium mb-6">Your saved recipes</h1>
      {recipes === null ? (
        <p className="text-ink/50 font-display text-lg py-12 text-center">Loading…</p>
      ) : (
        <MasonryGrid recipes={recipes} emptyLabel="Nothing saved yet — tap the heart on any recipe to save it here." />
      )}
    </div>
  )
}
