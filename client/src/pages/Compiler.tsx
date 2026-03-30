import { useState } from 'react'
import toast from 'react-hot-toast'
import Navbar from '../components/layout/Navbar'
import CodeEditor from '../components/editor/CodeEditor'
import OutputPanel from '../components/editor/OutputPanel'
import LanguageSelector from '../components/editor/LanguageSelector'
import Spinner from '../components/ui/Spinner'
import { useEditorStore } from '../store/editorStore'
import { useAuthStore } from '../store/authStore'
import { useRun } from '../hooks/useRun'
import { useLanguages } from '../hooks/useLanguages'
import { snippetApi } from '../services/api'
import { createLocalShare, saveLocalSnippet } from '../utils/localSnippet'

export default function Compiler() {
  useLanguages()
  const { run } = useRun()
  const { language, code, stdin, fontSize, theme, setFontSize, toggleTheme, resetCode, currentRun, isRunning } = useEditorStore()
  const { isLoggedIn } = useAuthStore()
  const [busyAction, setBusyAction] = useState<'save' | 'share' | null>(null)
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareUrl, setShareUrl] = useState('')

  const handleSave = async () => {
    if (!language || !code.trim()) {
      toast.error('Nothing to save')
      return
    }

    if (!isLoggedIn()) {
      saveLocalSnippet({ title: `${language.name} snippet`, code, languageKey: language.key, stdin })
      toast.success('Saved locally in this browser')
      return
    }

    setBusyAction('save')
    try {
      await snippetApi.create({ title: `${language.name} snippet`, code, languageKey: language.key, stdin })
      toast.success('Snippet saved!')
    } catch {
      toast.error('Failed to save snippet')
    } finally {
      setBusyAction(null)
    }
  }

  const handleShare = async () => {
    if (!language || !code.trim()) {
      toast.error('Nothing to share')
      return
    }

    setBusyAction('share')
    try {
      let slug: string

      if (isLoggedIn()) {
        const { data: snippet } = await snippetApi.create({ title: `${language.name} snippet`, code, languageKey: language.key, stdin })
        const { data: shareData } = await snippetApi.share(snippet.id)
        slug = shareData.shareSlug
      } else {
        slug = createLocalShare({ title: `${language.name} snippet`, code, languageKey: language.key, stdin })
      }

      const url = `${window.location.origin}/share/${slug}`
      setShareUrl(url)
      setShowShareModal(true)
      navigator.clipboard.writeText(url).then(() => {
        toast.success('Share link copied')
      }).catch(() => {
        toast.success('Share link generated')
      })
    } catch {
      toast.error('Failed to create share link')
    } finally {
      setBusyAction(null)
    }
  }

  const downloadCode = () => {
    if (!language || !code) {
      toast.error('No code to download')
      return
    }
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = language.fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="h-screen flex flex-col bg-surface-900 overflow-hidden">
      <Navbar />

      <div className="border-b border-surface-700 flex items-center gap-2 px-3 py-2 shrink-0 bg-surface-800/50 overflow-x-auto">
        <LanguageSelector />

        {language && <span className="text-xs text-surface-500 font-mono hidden sm:block">{language.version}</span>}

        <div className="flex items-center gap-1 ml-1">
          <span className="text-xs text-surface-500 hidden md:block">Font:</span>
          {[12, 14, 16, 18].map((s) => (
            <button
              key={s}
              onClick={() => setFontSize(s)}
              className={`text-xs px-1.5 py-0.5 rounded transition-colors ${fontSize === s ? 'bg-accent text-surface-900 font-bold' : 'text-surface-400 hover:text-surface-200 hover:bg-surface-700'}`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1.5 shrink-0">
          <button onClick={toggleTheme} className="btn-ghost py-1 text-xs" title="Toggle theme">
            {theme === 'vs-dark' ? '☀️' : '🌙'}
          </button>

          <button onClick={resetCode} className="btn-ghost py-1 text-xs">
            <span className="sm:hidden">↺</span><span className="hidden sm:inline">Reset</span>
          </button>

          <button onClick={downloadCode} className="btn-ghost py-1 text-xs">
            <span className="sm:hidden">↓</span><span className="hidden sm:inline">Download</span>
          </button>

          <button onClick={handleSave} disabled={busyAction !== null} className="btn-ghost py-1 text-xs min-w-[56px] justify-center">
            {busyAction === 'save' ? <Spinner className="w-3 h-3" /> : <><span className="sm:hidden">💾</span><span className="hidden sm:inline">Save</span></>}
          </button>

          <button onClick={handleShare} disabled={busyAction !== null} className="btn-ghost py-1 text-xs">
            <span className="sm:hidden">🔗</span><span className="hidden sm:inline">Share</span>
          </button>

          <button
            onClick={run}
            disabled={isRunning || !language}
            className="btn-primary py-1.5 text-xs min-w-[86px] justify-center"
          >
            {isRunning ? <><Spinner className="w-3 h-3" /> Running...</> : '▶ Run'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 min-w-0 border-r border-surface-700">
          <CodeEditor onRun={run} />
        </div>

        <div className="w-[42%] min-w-[300px] hidden md:flex flex-col">
          <OutputPanel />
        </div>
      </div>

      <div className="md:hidden border-t border-surface-700 h-64">
        <OutputPanel />
      </div>

      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowShareModal(false)}>
          <div className="panel p-5 max-w-md w-full animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-surface-100 mb-1">Share Link</h3>
            <p className="text-xs text-surface-400 mb-3">
              {isLoggedIn() ? 'Anyone with this link can view your code.' : 'This local link works on this browser/device.'}
            </p>
            <div className="flex gap-2">
              <input readOnly value={shareUrl} className="input text-xs flex-1 font-mono" onFocus={(e) => e.target.select()} />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl)
                    .then(() => toast.success('Copied!'))
                    .catch(() => toast.error('Copy failed'))
                }}
                className="btn-primary text-xs py-1"
              >
                Copy
              </button>
            </div>
            <button onClick={() => setShowShareModal(false)} className="mt-3 text-xs text-surface-400 hover:text-surface-200">Close</button>
          </div>
        </div>
      )}

      {!language && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-surface-400 bg-surface-800/90 border border-surface-700 rounded px-3 py-1">
          Waiting for language data from API...
        </div>
      )}
    </div>
  )
}
