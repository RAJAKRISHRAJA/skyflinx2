export default function CategoryFilter({ categories, active, onChange }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
      <button
        onClick={() => onChange('')}
        className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors focus-ring ${
          active === '' ? 'bg-forest text-parchment' : 'bg-white text-ink/70 hover:bg-ink/5 ring-1 ring-ink/10'
        }`}
      >
        All
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          onClick={() => onChange(c.slug)}
          className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors focus-ring ${
            active === c.slug ? 'bg-forest text-parchment' : 'bg-white text-ink/70 hover:bg-ink/5 ring-1 ring-ink/10'
          }`}
        >
          {c.name}
        </button>
      ))}
    </div>
  )
}
