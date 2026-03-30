import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import Navbar from '../components/layout/Navbar'
import StatusBadge from '../components/ui/StatusBadge'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/authStore'
import { snippetApi, executeApi } from '../services/api'
import type { Snippet, Run } from '../types'

export default function Dashboard() {
  const { isLoggedIn } = useAuthStore()
  const navigate = useNavigate()
  const [snippets, setSnippets] = useState<Snippet[]>([])
  const [runs, setRuns] = useState<Run[]>([])
  const [loadingSnippets, setLoadingSnippets] = useState(true)
  const [loadingRuns, setLoadingRuns] = useState(true)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<'snippets' | 'history'>('snippets')

  useEffect(() => {
    if (!isLoggedIn()) { navigate('/login'); return }
    loadSnippets()
    loadRuns()
  }, [])

  const loadSnippets = async () => {
    setLoadingSnippets(true)
    try {
      const { data } = await snippetApi.list()
      setSnippets(data.snippets)
    } catch { toast.error('Failed to load snippets') }
    finally { setLoadingSnippets(false) }
  }

  const loadRuns = async () => {
    setLoadingRuns(true)
    try {
      const { data } = await executeApi.history()
      setRuns(data.runs)
    } catch {}
    finally { setLoadingRuns(false) }
  }

  const deleteSnippet = async (id: string) => {
    if (!confirm('Delete this snippet?')) return
    try {
      await snippetApi.delete(id)
      setSnippets((prev) => prev.filter((s) => s.id !== id))
      toast.success('Deleted')
    } catch { toast.error('Failed to delete') }
  }

  const pinSnippet = async (id: string) => {
    try {
      const { data } = await snippetApi.pin(id)
      setSnippets((prev) => prev.map((s) => s.id === id ? { ...s, isPinned: data.isPinned } : s))
    } catch { toast.error('Failed to pin') }
  }

  const shareSnippet = async (id: string) => {
    try {
      const { data } = await snippetApi.share(id)
      const url = `${window.location.origin}/share/${data.shareSlug}`
      navigator.clipboard.writeText(url)
      toast.success('Share link copied!')
    } catch { toast.error('Failed to share') }
  }

  const openInEditor = (snippet: Snippet) => {
    localStorage.setItem('cf_draft', JSON.stringify({ languageKey: snippet.languageKey, code: snippet.code, stdin: snippet.stdin || '' }))
    navigate('/compiler')
  }

  const filteredSnippets = snippets.filter((s) => s.title.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="min-h-screen flex flex-col bg-surface-900">
      <Navbar />

      <div className="max-w-5xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-surface-100 mb-6">Dashboard</h1>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-surface-700 mb-6">
          {(['snippets', 'history'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px transition-colors ${tab === t ? 'border-accent text-accent' : 'border-transparent text-surface-400 hover:text-surface-200'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Snippets tab */}
        {tab === 'snippets' && (
          <>
            <div className="flex gap-3 mb-4">
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                className="input max-w-xs" placeholder="Search snippets…" />
              <Link to="/compiler" className="btn-primary text-sm">+ New</Link>
            </div>

            {loadingSnippets ? (
              <div className="flex justify-center py-12"><Spinner className="w-6 h-6 text-accent" /></div>
            ) : filteredSnippets.length === 0 ? (
              <div className="text-center py-16 text-surface-500">
                <p className="text-lg mb-2">No snippets yet</p>
                <Link to="/compiler" className="text-accent hover:underline text-sm">Write your first snippet →</Link>
              </div>
            ) : (
              <div className="grid gap-3">
                {filteredSnippets.map((s) => (
                  <div key={s.id} className="panel p-4 flex items-start gap-3 hover:border-surface-600 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {s.isPinned && <span className="text-accent-yellow text-xs">📌</span>}
                        <span className="font-medium text-surface-100 truncate">{s.title}</span>
                        <span className="text-xs font-mono text-surface-500 bg-surface-700 px-1.5 py-0.5 rounded">{s.languageKey}</span>
                        {s.isPublic && <span className="text-xs text-accent-green">public</span>}
                      </div>
                      <pre className="text-xs text-surface-400 truncate font-mono">{s.code.split('\n')[0]}</pre>
                      <p className="text-xs text-surface-600 mt-1">{formatDistanceToNow(new Date(s.updatedAt))} ago</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => openInEditor(s)} className="btn-ghost text-xs py-1">Open</button>
                      <button onClick={() => shareSnippet(s.id)} className="btn-ghost text-xs py-1">Share</button>
                      <button onClick={() => pinSnippet(s.id)} className="btn-ghost text-xs py-1">{s.isPinned ? 'Unpin' : 'Pin'}</button>
                      <button onClick={() => deleteSnippet(s.id)} className="btn-danger text-xs py-1">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Run history tab */}
        {tab === 'history' && (
          loadingRuns ? (
            <div className="flex justify-center py-12"><Spinner className="w-6 h-6 text-accent" /></div>
          ) : runs.length === 0 ? (
            <div className="text-center py-16 text-surface-500">No run history yet.</div>
          ) : (
            <div className="grid gap-2">
              {runs.map((r) => (
                <div key={r.id} className="panel p-3 flex items-center gap-3 text-sm">
                  <StatusBadge status={r.status} />
                  <span className="font-mono text-xs text-surface-400 bg-surface-700 px-2 py-0.5 rounded">{r.languageKey}</span>
                  <pre className="text-xs text-surface-400 truncate font-mono flex-1 hidden sm:block">{(r.code || '').split('\n')[0]}</pre>
                  {r.runtimeMs != null && <span className="text-xs text-surface-500 font-mono shrink-0">{r.runtimeMs}ms</span>}
                  <span className="text-xs text-surface-600 shrink-0">{formatDistanceToNow(new Date(r.createdAt))} ago</span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}
