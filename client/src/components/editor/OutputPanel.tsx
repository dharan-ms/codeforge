import { useState } from 'react'
import clsx from 'clsx'
import { useEditorStore } from '../../store/editorStore'
import StatusBadge from '../ui/StatusBadge'
import Spinner from '../ui/Spinner'
import toast from 'react-hot-toast'

type Tab = 'output' | 'input'

export default function OutputPanel() {
  const { currentRun, isRunning, stdin, setStdin } = useEditorStore()
  const [tab, setTab] = useState<Tab>('output')

  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success('Copied!')
    }).catch(() => {
      toast.error('Copy failed')
    })
  }

  const hasOutput = Boolean(currentRun?.stdout || currentRun?.stderr || currentRun?.compileOutput)

  return (
    <div className="flex flex-col h-full panel overflow-hidden">
      <div className="flex items-center border-b border-surface-700 px-2 shrink-0">
        {(['output', 'input'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={clsx(
              'px-3 py-2 text-xs font-medium capitalize transition-colors border-b-2 -mb-px',
              tab === t
                ? 'border-accent text-accent'
                : 'border-transparent text-surface-400 hover:text-surface-200',
            )}
          >
            {t}
          </button>
        ))}

        {currentRun && (
          <div className="ml-auto flex items-center gap-2 pr-1">
            <StatusBadge status={currentRun.status} />
          </div>
        )}
      </div>

      {tab === 'input' && (
        <div className="flex-1 p-3 flex flex-col gap-2">
          <p className="text-xs text-surface-400">Stdin — provide input your program reads from stdin</p>
          <textarea
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Enter program input here..."
            className="flex-1 input resize-none font-mono text-xs leading-relaxed"
            spellCheck={false}
          />
        </div>
      )}

      {tab === 'output' && (
        <div className="flex-1 overflow-auto font-mono text-xs leading-relaxed">
          {isRunning && !hasOutput && (
            <div className="flex items-center gap-3 p-4 text-surface-400">
              <Spinner /> <span>Executing...</span>
            </div>
          )}

          {!isRunning && !currentRun && (
            <div className="p-4 text-surface-500 text-sm">
              Press <kbd className="px-1.5 py-0.5 bg-surface-700 rounded text-xs">Ctrl+Enter</kbd> or click Run to execute your code.
            </div>
          )}

          {currentRun?.compileOutput && (
            <Section label="Compile Output" color="text-accent-orange" content={currentRun.compileOutput} onCopy={copy} />
          )}
          {currentRun?.stdout && (
            <Section label="stdout" color="text-accent-green" content={currentRun.stdout} onCopy={copy} />
          )}
          {currentRun?.stderr && (
            <Section label="stderr" color="text-accent-red" content={currentRun.stderr} onCopy={copy} />
          )}

          {currentRun && !hasOutput && currentRun.status === 'COMPLETED' && (
            <div className="p-4 text-surface-500 text-sm italic">Program exited with no output.</div>
          )}

          {currentRun && !hasOutput && ['FAILED', 'RUNTIME_ERROR', 'TIMEOUT', 'COMPILE_ERROR'].includes(currentRun.status) && (
            <div className="p-4 text-surface-400 text-sm">Execution finished with status: <span className="font-semibold">{currentRun.status}</span></div>
          )}

          {currentRun && ['COMPLETED', 'RUNTIME_ERROR', 'TIMEOUT', 'FAILED'].includes(currentRun.status) && (
            <div className="border-t border-surface-700 px-3 py-2 flex flex-wrap gap-4 text-xs text-surface-400 bg-surface-900/50">
              {currentRun.runtimeMs != null && <Stat label="Time" value={`${currentRun.runtimeMs} ms`} />}
              {currentRun.exitCode != null && <Stat label="Exit" value={String(currentRun.exitCode)} />}
              {currentRun.memoryKb != null && currentRun.memoryKb > 0 && <Stat label="Memory" value={`${currentRun.memoryKb} KB`} />}
              <Stat label="Language" value={currentRun.languageKey} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Section({ label, color, content, onCopy }: { label: string; color: string; content: string; onCopy: (s: string) => void }) {
  return (
    <div className="border-b border-surface-700 last:border-0">
      <div className={clsx('flex items-center justify-between px-3 py-1.5 border-b border-surface-700 bg-surface-900/40', color)}>
        <span className="font-semibold">{label}</span>
        <button onClick={() => onCopy(content)} className="text-surface-400 hover:text-surface-200 transition-colors text-xs">copy</button>
      </div>
      <pre className="p-3 whitespace-pre-wrap break-all text-surface-200 overflow-x-auto">{content}</pre>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span><span className="text-surface-500">{label}: </span><span className="text-surface-300 font-mono">{value}</span></span>
  )
}
