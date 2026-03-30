import { useCallback } from 'react'
import toast from 'react-hot-toast'
import { executeApi } from '../services/api'
import { watchRun } from '../services/socket'
import { useEditorStore } from '../store/editorStore'
import type { Run, RunStatus } from '../types'

const TERMINAL_STATUSES: ReadonlySet<RunStatus> = new Set([
  'COMPLETED',
  'COMPILE_ERROR',
  'RUNTIME_ERROR',
  'TIMEOUT',
  'FAILED',
])

export function useRun() {
  const { language, code, stdin, setCurrentRun, setIsRunning, saveDraft } = useEditorStore()

  const run = useCallback(async () => {
    if (!language || !code.trim()) {
      toast.error('Please select a language and write some code.')
      return
    }

    setIsRunning(true)
    setCurrentRun({ id: '', status: 'QUEUED', languageKey: language.key, createdAt: new Date().toISOString() })
    saveDraft()

    try {
      const { data } = await executeApi.run({ language: language.key, code, stdin })
      const { runId } = data

      setCurrentRun({ id: runId, status: 'QUEUED', languageKey: language.key, createdAt: new Date().toISOString() })

      let finished = false
      let pollTimer: ReturnType<typeof setTimeout> | null = null

      const finalize = () => {
        if (finished) return
        finished = true
        if (pollTimer) clearTimeout(pollTimer)
        setIsRunning(false)
        unwatch()
      }

      const unwatch = watchRun(runId, (update) => {
        setCurrentRun((prev: Run | null) => (prev ? { ...prev, ...update } : (update as Run)))

        if (update.status && TERMINAL_STATUSES.has(update.status as RunStatus)) {
          finalize()
          if (update.status === 'COMPLETED') toast.success('Execution completed')
          else if (update.status === 'TIMEOUT') toast.error('Execution timed out')
          else if (update.status === 'COMPILE_ERROR') toast.error('Compilation failed')
          else toast.error(`Execution ${update.status.toLowerCase().replace('_', ' ')}`)
        }
      })

      pollTimer = setTimeout(async () => {
        if (finished) return
        try {
          const { data: runData } = await executeApi.getById(runId)
          setCurrentRun(runData)
        } finally {
          finalize()
        }
      }, 15000)
    } catch (err: unknown) {
      const responseMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      const isNetworkError = !(err as { response?: unknown })?.response
      const message = responseMessage
        || (isNetworkError
          ? 'Backend unreachable. Start server + worker + Redis/Postgres.'
          : 'Execution request failed')
      toast.error(message)
      setIsRunning(false)
      setCurrentRun(null)
    }
  }, [language, code, stdin, setCurrentRun, setIsRunning, saveDraft])

  return { run }
}
