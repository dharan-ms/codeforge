import { io } from 'socket.io-client'
import { getSocketURL } from '../config/env'
import type { Run } from '../types'

const socket = io(getSocketURL(), {
  autoConnect: false,
  reconnectionDelayMax: 3000,
})

export function connectSocket() {
  if (!socket.connected) socket.connect()
}

export function disconnectSocket() {
  if (socket.connected) socket.disconnect()
}

export function watchRun(runId: string, cb: (data: Partial<Run>) => void) {
  connectSocket()
  socket.emit('watch:run', runId)

  const handler = (data: Partial<Run> & { runId: string }) => {
    if (data.runId === runId) cb(data)
  }

  socket.on('run:update', handler)

  return () => {
    socket.emit('unwatch:run', runId)
    socket.off('run:update', handler)
  }
}

export default socket
