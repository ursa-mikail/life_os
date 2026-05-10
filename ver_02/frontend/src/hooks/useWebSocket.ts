import { useState, useEffect, useRef } from 'react';
import type { WSMessage } from '../types';

export function useWebSocket() {
  const [lastUpdate, setLastUpdate] = useState<WSMessage|null>(null);
  const [connected, setConnected]   = useState(false);
  const wsRef   = useRef<WebSocket|null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>|null>(null);

  useEffect(() => {
    let active = true;
    const connect = () => {
      if (!active) return;
      const proto = location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(`${proto}://${location.host}/ws`);
      wsRef.current = ws;
      ws.onopen  = () => { if (active) setConnected(true); };
      ws.onclose = () => {
        if (active) { setConnected(false); timerRef.current = setTimeout(connect, 3000); }
      };
      ws.onerror = () => ws.close();
      ws.onmessage = (e) => {
        try { const msg = JSON.parse(e.data) as WSMessage; if (active) setLastUpdate(msg); }
        catch {}
      };
    };
    connect();
    return () => { active = false; wsRef.current?.close(); if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  return { lastUpdate, connected };
}
