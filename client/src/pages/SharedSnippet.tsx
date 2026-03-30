import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import toast from 'react-hot-toast'
import Navbar from '../components/layout/Navbar'
import Spinner from '../components/ui/Spinner'
import { snippetApi } from '../services/api'
import type { Snippet } from '../types'
import { getLocalShare } from '../utils/localSnippet'

const LANG_MAP: Record<string, string> = {
  python: 'python', javascript: 'javascript', typescript: 'typescript', c: 'c', cpp: 'cpp',
  java: 'java', go: 'go', rust: 'rust', csharp: 'csharp', php: 'php', ruby: 'ruby',
  kotlin: 'kotlin', swift: 'swift', bash: 'shell',
}

type SharedSnippetView = Snippet & { user?: { name?: string } }

export default function SharedSnippet() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [snippet, setSnippet] = useState<SharedSnippetView | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!slug) return

    const local = getLocalShare(slug)
    if (local) {
      setSnippet(local)
      setLoading(false)
      return
    }

    snippetApi.getShared(slug)
      .then(({ data }) => setSnippet(data as SharedSnippetView))
      .catch(() => setError('Snippet not found or no longer public.'))
      .finally(() => setLoading(false))
  }, [slug])

  const copyCode = () => {
    if (!snippet) return
    navigator.clipboard.writeText(snippet.code)
      .then(() => toast.success('Code copied'))
      .catch(() => toast.error('Copy failed'))
  }

  const openInEditor = () => {
    if (!snippet) return
    localStorage.setItem('cf_draft', JSON.stringify({ languageKey: snippet.languageKey, code: snippet.code, stdin: snippet.stdin || '' }))
    navigate('/compiler')
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-900">
      <Navbar />

      <div className="max-w-5xl mx-auto w-full px-4 py-8 flex-1">
        {loading && <div className="flex justify-center py-20"><Spinner className="w-8 h-8 text-accent" /></div>}

        {error && (
          <div className="text-center py-20">
            <p className="text-surface-400 text-lg mb-4">{error}</p>
            <Link to="/compiler" className="btn-primary">Go to Editor</Link>
          </div>
        )}

        {snippet && (
          <>
            <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
              <div>
                <h1 className="text-xl font-bold text-surface-100">{snippet.title}</h1>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-mono text-surface-400 bg-surface-700 px-2 py-0.5 rounded">{snippet.languageKey}</span>
                  {snippet.user?.name && <span className="text-xs text-surface-500">by {snippet.user.name}</span>}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={copyCode} className="btn-ghost text-sm">Copy Code</button>
                <button onClick={openInEditor} className="btn-primary text-sm">Open in Editor</button>
              </div>
            </div>

            <div className="panel overflow-hidden" style={{ height: 'calc(100vh - 300px)', minHeight: 400 }}>
              <div className="border-b border-surface-700 px-4 py-2 flex items-center gap-2 bg-surface-900/50">
                <span className="text-xs text-surface-400">Read-only</span>
                <span className="text-xs text-surface-600 font-mono ml-auto">{snippet.languageKey}</span>
              </div>
              <Editor
                height="calc(100% - 37px)"
                language={LANG_MAP[snippet.languageKey] ?? 'plaintext'}
                value={snippet.code}
                theme="vs-dark"
                options={{ readOnly: true, minimap: { enabled: false }, fontSize: 14, fontFamily: '"IBM Plex Mono", monospace', padding: { top: 12 }, scrollBeyondLastLine: false, automaticLayout: true }}
              />
            </div>

            {snippet.stdin && (
              <div className="panel mt-4 p-4">
                <h3 className="text-xs font-semibold text-surface-400 mb-2">Stdin</h3>
                <pre className="text-xs text-surface-300 font-mono whitespace-pre-wrap">{snippet.stdin}</pre>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
