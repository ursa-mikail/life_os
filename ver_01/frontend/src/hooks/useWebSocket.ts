import { useState, useEffect, useRef } from 'react'
import type { LiveUpdate } from '../types'

export function useWebSocket() {
  const [lastUpdate, setLastUpdate] = useState<LiveUpdate | null>(null)
  const [connected, setConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const retryRef = useRef<number>(0)

  useEffect(() => {
    function connect() {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
      const url = `${protocol}://${window.location.host}/ws`
      const ws = new WebSocket(url)
      wsRef.current = ws

      ws.onopen = () => { setConnected(true); retryRef.current = 0 }
      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data) as LiveUpdate
          if (data.type === 'live_update') setLastUpdate(data)
        } catch {}
      }
      ws.onclose = () => {
        setConnected(false)
        const delay = Math.min(1000 * 2 ** retryRef.current, 30000)
        retryRef.current++
        setTimeout(connect, delay)
      }
      ws.onerror = () => ws.close()
    }
    connect()
    return () => { wsRef.current?.close() }
  }, [])

  return { lastUpdate, connected }
}
