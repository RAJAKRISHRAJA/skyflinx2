import { useNavigate } from 'react-router-dom'
import client from '../api/client.js'
import RecipeForm from '../components/RecipeForm.jsx'

export default function UploadRecipe() {
  const navigate = useNavigate()

  async function handleSubmit(fd) {
    const { data } = await client.post('/recipes/', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    navigate(`/recipes/${data.slug}`)
  }

  return <RecipeForm onSubmit={handleSubmit} submitLabel="Post recipe" />
}
