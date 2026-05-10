import React from 'react';
import type { GenresControls } from '../../types/controls';

interface Props { value: GenresControls; onChange: (v: GenresControls) => void; }
const set = (p: Props, k: keyof GenresControls, v: any) => p.onChange({ ...p.value, [k]: v });

export const GenresTab: React.FC<Props> = (p) => {
  const color = '#d06af7';
  const lbl = 'text-[10px] font-mono text-text-faint uppercase tracking-widest mb-1.5 block';
  const allF = ['enjoyment','mood_score','energy_after','duration_min','planned','location_type','hour_of_day'];
  const toggle = (f: string) => {
    const next = p.value.features.includes(f)
      ? p.value.features.filter(x=>x!==f)
      : [...p.value.features, f];
    set(p, 'features', next);
  };
  const archetypes = ['Flow State Hunter','Night Owl Creator','Social Butterfly','Athlete Mode','The Recoverer'];
  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <div className="w-2 h-2 rounded-full" style={{background:color,boxShadow:`0 0 6px ${color}`}} />
        <span className="text-xs font-semibold text-text">Genres Controls</span>
      </div>

      <div><label className={lbl}>K clusters — {p.value.k}</label>
        <input type="range" min={2} max={8} value={p.value.k}
          onChange={e=>set(p,'k',+e.target.value)} className="w-full accent-[#d06af7]" /></div>

      <div><label className={lbl}>Min similarity — {p.value.similarity.toFixed(2)}</label>
        <input type="range" min={0.4} max={0.95} step={0.05} value={p.value.similarity}
          onChange={e=>set(p,'similarity',+e.target.value)} className="w-full accent-[#d06af7]" /></div>

      <div><label className={lbl}>Features</label>
        <div className="flex gap-1.5 flex-wrap">
          {allF.map(f=>(
            <button key={f} onClick={()=>toggle(f)}
              className="text-[10px] px-2 py-0.5 rounded-lg border font-mono transition-all"
              style={p.value.features.includes(f)?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {f.replace(/_/g,' ')}</button>))}
        </div></div>

      <div><label className={lbl}>Archetype focus</label>
        <div className="flex flex-col gap-1">
          {archetypes.map((a,i)=>(
            <button key={i} onClick={()=>set(p,'selected',i)}
              className="text-left text-[10px] px-2 py-1 rounded-lg border font-mono transition-all"
              style={p.value.selected===i?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {a}</button>))}
        </div></div>
    </div>
  );
};