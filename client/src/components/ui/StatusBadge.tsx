import clsx from 'clsx'
import type { RunStatus } from '../../types'

const cfg: Record<RunStatus, { label: string; cls: string }> = {
  QUEUED:        { label: 'Queued',        cls: 'bg-surface-700 text-surface-300' },
  RUNNING:       { label: 'Running…',      cls: 'bg-accent-muted/30 text-accent animate-pulse' },
  COMPLETED:     { label: 'Completed',     cls: 'bg-accent-green/20 text-accent-green' },
  COMPILE_ERROR: { label: 'Compile Error', cls: 'bg-accent-orange/20 text-accent-orange' },
  RUNTIME_ERROR: { label: 'Runtime Error', cls: 'bg-accent-red/20 text-accent-red' },
  TIMEOUT:       { label: 'Timeout',       cls: 'bg-accent-yellow/20 text-accent-yellow' },
  FAILED:        { label: 'Failed',        cls: 'bg-accent-red/20 text-accent-red' },
}

export default function StatusBadge({ status }: { status: RunStatus }) {
  const { label, cls } = cfg[status] ?? cfg.FAILED
  return <span className={clsx('status-badge', cls)}>{label}</span>
}
