import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import RecipeDetailPage from './pages/RecipeDetailPage.jsx'
import UploadRecipe from './pages/UploadRecipe.jsx'
import EditRecipe from './pages/EditRecipe.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import SavedRecipes from './pages/SavedRecipes.jsx'
import MyRecipes from './pages/MyRecipes.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

export default function App() {
  return (
    <div className="min-h-screen bg-parchment text-ink font-body">
      <Navbar />
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recipes/:slug" element={<RecipeDetailPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/upload" element={<ProtectedRoute><UploadRecipe /></ProtectedRoute>} />
          <Route path="/recipes/:slug/edit" element={<ProtectedRoute><EditRecipe /></ProtectedRoute>} />
          <Route path="/saved" element={<ProtectedRoute><SavedRecipes /></ProtectedRoute>} />
          <Route path="/mine" element={<ProtectedRoute><MyRecipes /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  )
}
