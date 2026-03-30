import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-900 flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-7xl font-mono font-bold text-surface-700 mb-4">404</h1>
      <p className="text-surface-400 mb-6">This page doesn't exist.</p>
      <Link to="/" className="btn-primary">Go Home</Link>
    </div>
  )
}
