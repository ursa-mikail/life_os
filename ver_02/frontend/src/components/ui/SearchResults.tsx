import React from 'react';
import type { Event } from '../../types';

const ICONS: Record<string,string> = {
  sleep:'😴', exercise:'💪', work:'💻', food:'🍽️', social:'🎉',
  creative:'🎨', leisure:'🎮', wellness:'🧘', errands:'📦',
};
const COLORS: Record<string,string> = {
  sleep:'#818cf8', exercise:'#22d3ee', work:'#a78bfa', food:'#fb923c',
  social:'#fbbf24', creative:'#f472b6', leisure:'#4ade80', wellness:'#2dd4bf', errands:'#94a3b8',
};

export const SearchResults: React.FC<{ events: Event[]; query: string; onClose: () => void }> = ({ events, query, onClose }) => (
  <div className="h-full flex flex-col overflow-hidden">
    <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
      <div>
        <span className="text-sm font-semibold text-text">"{query}"</span>
        <span className="text-xs text-text-faint ml-2">{events.length} results</span>
      </div>
      <button onClick={onClose} className="text-text-faint hover:text-text transition-colors text-lg">×</button>
    </div>
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
      {events.length === 0 && (
        <div className="text-center py-12 text-text-faint text-sm">No events found for "{query}"</div>
      )}
      {events.map(event => {
        const c = COLORS[event.category] || '#667788';
        return (
          <div key={event.id} className="flex items-start gap-3 p-3 rounded-xl border border-border hover:border-opacity-50 transition-all"
            style={{borderColor:`${c}25`, background:`${c}06`}}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-base"
              style={{background:`${c}18`}}>{ICONS[event.category] || '📋'}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-text truncate">{event.title}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border flex-shrink-0"
                  style={{color:c, borderColor:`${c}30`, background:`${c}12`}}>{event.category}</span>
                {event.planned || <span className="text-[10px] text-[#f7c46a] font-mono flex-shrink-0">spontaneous</span>}
              </div>
              <div className="flex items-center gap-3 text-[10px] text-text-faint font-mono">
                <span>{new Date(event.started_at).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span>
                {event.duration_min > 0 && <span>{event.duration_min}min</span>}
                {event.location && <span className="truncate">📍 {event.location}</span>}
                {event.enjoyment > 0 && <span>⭐ {event.enjoyment}/10</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
