import { useEffect, useState } from 'react'
import client from '../api/client.js'

const emptyForm = {
  title: '', description: '', ingredients: '', instructions: '',
  category: '', tag_names: '', cook_time_minutes: 30, servings: 2, difficulty: 'easy',
}

export default function RecipeForm({ initial, onSubmit, submitLabel = 'Post recipe' }) {
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    client.get('/categories/').then(({ data }) => setCategories(data))
  }, [])

  useEffect(() => {
    if (!initial) return
    setForm({
      title: initial.title || '',
      description: initial.description || '',
      ingredients: initial.ingredients || '',
      instructions: initial.instructions || '',
      category: initial.category?.id || '',
      tag_names: (initial.tags || []).map((t) => t.name).join(', '),
      cook_time_minutes: initial.cook_time_minutes || 30,
      servings: initial.servings || 2,
      difficulty: initial.difficulty || 'easy',
    })
    setPreview(initial.image || null)
  }, [initial])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  function handleImage(e) {
    const file = e.target.files[0]
    if (!file) return
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!initial && !imageFile) {
      setError('Please choose a photo of the dish.')
      return
    }
    setSaving(true)
    try {
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('description', form.description)
      fd.append('ingredients', form.ingredients)
      fd.append('instructions', form.instructions)
      if (form.category) fd.append('category', form.category)
      fd.append('cook_time_minutes', form.cook_time_minutes)
      fd.append('servings', form.servings)
      fd.append('difficulty', form.difficulty)
      form.tag_names.split(',').map((t) => t.trim()).filter(Boolean).forEach((t) => fd.append('tag_names', t))
      if (imageFile) fd.append('image', imageFile)
      await onSubmit(fd)
    } catch (err) {
      setError(err.response?.data ? JSON.stringify(err.response.data) : 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto animate-rise">
      <h1 className="font-display text-3xl font-medium mb-6">{submitLabel === 'Post recipe' ? 'Share a recipe' : 'Edit recipe'}</h1>

      {error && <p className="mb-4 text-sm text-rust bg-rust/10 rounded-lg px-4 py-2">{error}</p>}

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-1.5">Photo</label>
          <label className="block aspect-[3/4] rounded-xl overflow-hidden ring-1 ring-ink/15 bg-white cursor-pointer relative group">
            {preview ? (
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full grid place-items-center text-ink/40 text-sm">Click to upload</div>
            )}
            <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
            <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/10 transition-colors" />
          </label>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Title</label>
            <input name="title" value={form.title} onChange={handleChange} required
              className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3}
              className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">Category</label>
              <select name="category" value={form.category} onChange={handleChange}
                className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none">
                <option value="">None</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Difficulty</label>
              <select name="difficulty" value={form.difficulty} onChange={handleChange}
                className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">Cook time (min)</label>
              <input type="number" min="1" name="cook_time_minutes" value={form.cook_time_minutes} onChange={handleChange}
                className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Servings</label>
              <input type="number" min="1" name="servings" value={form.servings} onChange={handleChange}
                className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Tags (comma separated)</label>
            <input name="tag_names" value={form.tag_names} onChange={handleChange} placeholder="quick, vegan, comfort-food"
              className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none" />
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6 mt-6">
        <div>
          <label className="block text-sm font-medium mb-1.5">Ingredients (one per line)</label>
          <textarea name="ingredients" value={form.ingredients} onChange={handleChange} rows={8} required
            className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none font-mono" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Instructions (one step per line)</label>
          <textarea name="instructions" value={form.instructions} onChange={handleChange} rows={8} required
            className="w-full bg-white ring-1 ring-ink/15 rounded-lg px-3.5 py-2.5 text-sm focus-ring outline-none font-mono" />
        </div>
      </div>

      <button disabled={saving} className="mt-6 bg-rust text-parchment px-6 py-3 rounded-full font-medium disabled:opacity-50 hover:bg-clay transition-colors">
        {saving ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
