import React, { useState, useRef, useEffect } from 'react';
import { api } from '../../lib/api';
import type { Event } from '../../types';

export const SearchBar: React.FC<{ onResults: (events: Event[], query: string) => void }> = ({ onResults }) => {
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.length < 2) { setSuggestions([]); return; }
    const t = setTimeout(() => {
      api.autocomplete(q).then(d => setSuggestions(d.suggestions?.slice(0,6) ?? [])).catch(() => {});
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const search = async (query: string) => {
    if (!query.trim()) return;
    try {
      const res = await api.search(query);
      onResults(res.events ?? [], query);
      setOpen(false);
    } catch {}
  };

  return (
    <div ref={ref} className="relative">
      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-border bg-muted">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-text-faint flex-shrink-0">
          <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1.2"/>
          <path d="M8 8l2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
        <input
          value={q} onChange={e => { setQ(e.target.value); setOpen(true); }}
          onKeyDown={e => { if (e.key==='Enter') search(q); if (e.key==='Escape') setOpen(false); }}
          placeholder="Search events..."
          className="flex-1 bg-transparent text-xs text-text placeholder:text-text-faint outline-none min-w-0"
        />
        {q && <button onClick={() => { setQ(''); setSuggestions([]); onResults([], ''); }}
          className="text-text-faint hover:text-text text-sm">×</button>}
      </div>
      {open && suggestions.length > 0 && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-panel border border-border rounded-xl shadow-2xl overflow-hidden">
          {suggestions.map((s, i) => (
            <button key={i} onClick={() => { setQ(s.text); search(s.text); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-left hover:bg-muted transition-colors">
              <span className="text-[10px] font-mono text-text-faint px-1.5 py-0.5 rounded border border-border">{s.type}</span>
              <span className="text-text flex-1 truncate">{s.text}</span>
              <span className="text-text-faint text-[10px]">{s.count}×</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
