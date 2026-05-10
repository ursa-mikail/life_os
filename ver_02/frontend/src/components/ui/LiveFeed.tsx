import React from 'react';
import type { WSMessage } from '../../types';

const ICONS: Record<string,string> = {
  sleep:'😴', exercise:'💪', work:'💻', food:'🍽️', social:'🎉',
  creative:'🎨', leisure:'🎮', wellness:'🧘', errands:'📦',
};
const COLORS: Record<string,string> = {
  sleep:'#818cf8', exercise:'#22d3ee', work:'#a78bfa', food:'#fb923c',
  social:'#fbbf24', creative:'#f472b6', leisure:'#4ade80', wellness:'#2dd4bf',
};

export const LiveFeed: React.FC<{ liveUpdate: WSMessage|null; connected: boolean }> = ({ liveUpdate, connected }) => {
  if (!connected) return (
    <div className="text-center py-8">
      <div className="text-2xl mb-2">📡</div>
      <div className="text-xs text-text-faint">Connecting to live feed…</div>
    </div>
  );
  const ev = liveUpdate?.payload?.latest_event;
  const c = ev ? (COLORS[ev.category] || '#667788') : '#667788';
  return (
    <div className="space-y-3">
      {ev && (
        <div className="p-3 rounded-xl border transition-all animate-pulse-slow"
          style={{borderColor:`${c}30`, background:`${c}08`}}>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-accent-green live-dot" />
            <span className="text-[10px] font-mono text-text-faint uppercase tracking-widest">Latest event</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{ICONS[ev.category] || '📋'}</span>
            <div>
              <div className="text-sm font-medium text-text">{ev.title}</div>
              <div className="text-[10px] text-text-faint font-mono">
                {ev.duration_min}min · enjoyment {ev.enjoyment}/10 · {ev.planned ? 'planned' : 'spontaneous'}
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
        {[
          ['Chaos score', liveUpdate?.payload.chaos_score?.toFixed(1) ?? '—', '#f7c46a'],
          ['Events today', liveUpdate?.payload.today_count ?? '—', '#7c6af7'],
        ].map(([l,v,col]) => (
          <div key={l as string} className="p-2 rounded-lg border border-border">
            <div className="text-text-faint mb-1">{l as string}</div>
            <div className="text-sm font-bold" style={{color:col as string}}>{String(v)}</div>
          </div>
        ))}
      </div>
      <div className="text-[9px] text-text-faint font-mono text-center opacity-50">
        {liveUpdate && `updated ${new Date(liveUpdate.payload.timestamp).toLocaleTimeString()}`}
      </div>
    </div>
  );
};
