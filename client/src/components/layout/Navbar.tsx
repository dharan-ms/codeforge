import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function Navbar() {
  const { user, clearAuth, isLoggedIn } = useAuthStore()
  const navigate = useNavigate()

  const logout = () => { clearAuth(); navigate('/') }

  return (
    <header className="h-12 border-b border-surface-700 bg-surface-900 flex items-center px-4 gap-4 z-50 shrink-0">
      <Link to="/" className="flex items-center gap-2 font-bold text-surface-100 hover:text-accent transition-colors">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
        </svg>
        <span className="font-mono tracking-tight">CodeForge</span>
      </Link>

      <nav className="flex items-center gap-1 ml-2">
        <Link to="/compiler" className="btn-ghost text-xs py-1">Editor</Link>
        {isLoggedIn() && <Link to="/dashboard" className="btn-ghost text-xs py-1">Dashboard</Link>}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        {isLoggedIn() ? (
          <>
            <span className="text-xs text-surface-400 hidden sm:block">{user?.email}</span>
            <button onClick={logout} className="btn-ghost text-xs py-1">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"  className="btn-ghost text-xs py-1">Login</Link>
            <Link to="/signup" className="btn-primary text-xs py-1.5">Sign Up</Link>
          </>
        )}
      </div>
    </header>
  )
}
