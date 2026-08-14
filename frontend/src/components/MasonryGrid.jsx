import RecipeCard from './RecipeCard.jsx'

export default function MasonryGrid({ recipes, emptyLabel = 'No recipes yet.' }) {
  if (!recipes || recipes.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="font-display text-xl text-ink/60">{emptyLabel}</p>
      </div>
    )
  }
  return (
    <div className="masonry">
      {recipes.map((r) => (
        <RecipeCard key={r.id} recipe={r} />
      ))}
    </div>
  )
}
