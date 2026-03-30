import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Compiler from './pages/Compiler'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import SharedSnippet from './pages/SharedSnippet'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/"            element={<Home />} />
      <Route path="/compiler"    element={<Compiler />} />
      <Route path="/login"       element={<Login />} />
      <Route path="/signup"      element={<Signup />} />
      <Route path="/dashboard"   element={<Dashboard />} />
      <Route path="/share/:slug" element={<SharedSnippet />} />
      <Route path="*"            element={<NotFound />} />
    </Routes>
  )
}
