import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import client from '../api/client.js'
import RecipeForm from '../components/RecipeForm.jsx'

export default function EditRecipe() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [recipe, setRecipe] = useState(null)

  useEffect(() => {
    client.get(`/recipes/${slug}/`).then(({ data }) => setRecipe(data))
  }, [slug])

  async function handleSubmit(fd) {
    const { data } = await client.patch(`/recipes/${slug}/`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    navigate(`/recipes/${data.slug}`)
  }

  if (!recipe) return <p className="py-24 text-center font-display text-xl text-ink/50">Loading…</p>

  return <RecipeForm initial={recipe} onSubmit={handleSubmit} submitLabel="Save changes" />
}
