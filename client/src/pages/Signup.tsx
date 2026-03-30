import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authApi } from '../services/api'
import { useAuthStore } from '../store/authStore'
import Spinner from '../components/ui/Spinner'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email || !password) { toast.error('Email and password are required'); return }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const { data } = await authApi.signup({ email, password, name: name || undefined })
      setAuth(data.user, data.token)
      toast.success('Account created!')
      navigate('/compiler')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Signup failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-surface-900 flex flex-col items-center justify-center px-4">
      <Link to="/" className="flex items-center gap-2 font-mono font-bold text-surface-100 mb-8 hover:text-accent transition-colors">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
        </svg>
        CodeForge
      </Link>

      <div className="panel p-8 w-full max-w-sm">
        <h1 className="text-xl font-bold text-surface-100 mb-6">Create account</h1>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs text-surface-400 mb-1">Name <span className="text-surface-600">(optional)</span></label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="input" placeholder="Your name" autoFocus />
          </div>
          <div>
            <label className="block text-xs text-surface-400 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="input" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-xs text-surface-400 mb-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="input" placeholder="Min. 6 characters" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
            {loading ? <Spinner className="w-4 h-4" /> : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-surface-400">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:text-accent-hover">Login</Link>
        </p>
      </div>
    </div>
  )
}
