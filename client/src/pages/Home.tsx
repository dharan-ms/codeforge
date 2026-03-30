import { Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'

const LANGS = ['Python', 'JavaScript', 'TypeScript', 'C', 'C++', 'Java', 'Go', 'Rust', 'C#', 'PHP', 'Ruby', 'Kotlin', 'Swift', 'Bash']

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-900">
      <Navbar />

      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-4 py-24 flex-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-mono mb-6 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse inline-block" />
          14 languages · Docker sandboxed · Real-time output
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold text-surface-100 mb-4 leading-tight tracking-tight animate-fade-in">
          Code. Run. Share.
          <br />
          <span className="text-accent">Instantly.</span>
        </h1>

        <p className="text-surface-400 text-lg max-w-xl mb-8 animate-fade-in">
          A full-featured online compiler supporting 14 languages with secure Docker execution, real-time output, and shareable code snippets.
        </p>

        <div className="flex flex-wrap gap-3 justify-center animate-fade-in">
          <Link to="/compiler" className="btn-primary px-6 py-2.5 text-sm">
            Start Coding →
          </Link>
          <Link to="/signup" className="btn-ghost border border-surface-600 px-6 py-2.5 text-sm">
            Create Account
          </Link>
        </div>
      </section>

      {/* Languages */}
      <section className="px-4 py-16 border-t border-surface-700">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center text-xl font-semibold text-surface-200 mb-8">Supported Languages</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {LANGS.map((l) => (
              <span key={l} className="px-3 py-1.5 bg-surface-800 border border-surface-700 rounded-md text-sm font-mono text-surface-300 hover:border-accent/50 hover:text-accent transition-colors cursor-default">
                {l}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-16 border-t border-surface-700 text-center">
        <h2 className="text-2xl font-bold text-surface-100 mb-3">Ready to start?</h2>
        <p className="text-surface-400 mb-6">No signup required to run code. Sign up to save and share.</p>
        <Link to="/compiler" className="btn-primary px-8 py-3">Open Editor</Link>
      </section>

      <footer className="border-t border-surface-700 py-6 text-center text-xs text-surface-500">
        CodeForge — Secure online compiler platform
      </footer>
    </div>
  )
}
