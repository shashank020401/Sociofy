import { useEffect, useState } from 'react'
import axios from 'axios'
import { serverUrl } from '../App'

export default function ConnectionStatus() {
  const [status, setStatus] = useState('checking')
  useEffect(() => {
    const controller = new AbortController()
    async function check() {
      try {
        const response = await axios.get(serverUrl + '/api/health', { signal: controller.signal, timeout: 5000 })
        if (!controller.signal.aborted) setStatus(response.data.status === 'ok' ? 'connected' : 'offline')
      } catch {
        if (!controller.signal.aborted) setStatus('offline')
      }
    }
    check()
    const timer = window.setInterval(check, 30000)
    return () => { controller.abort(); window.clearInterval(timer) }
  }, [])
  return <div className={'connection-status ' + status} role="status">
    <i aria-hidden="true"/> {status === 'connected' ? 'Server connected' : status === 'offline' ? 'Server offline' : 'Connecting…'}
  </div>
}
