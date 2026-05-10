import React from 'react';
import type { TriggersControls } from '../../types/controls';

interface Props { value: TriggersControls; onChange: (v: TriggersControls) => void; }
const set = (p: Props, k: keyof TriggersControls, v: any) => p.onChange({ ...p.value, [k]: v });

export const TriggersTab: React.FC<Props> = (p) => {
  const color = '#f7c46a';
  const sel = 'w-full bg-muted border border-border rounded-lg px-2 py-1.5 text-xs text-text focus:outline-none cursor-pointer';
  const lbl = 'text-[10px] font-mono text-text-faint uppercase tracking-widest mb-1.5 block';
  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <div className="w-2 h-2 rounded-full" style={{background:color,boxShadow:`0 0 6px ${color}`}} />
        <span className="text-xs font-semibold text-text">Triggers Controls</span>
      </div>

      <div><label className={lbl}>Target outcome</label>
        <select className={sel} value={p.value.target} onChange={e=>set(p,'target',e.target.value)}>
          <option value="">All outcomes</option>
          {['poor_sleep','low_energy','bad_mood','sugar_craving','irritability','high_satisfaction'].map(t=>(
            <option key={t} value={t}>{t.replace(/_/g,' ')}</option>))}
        </select></div>

      <div><label className={lbl}>Min confidence — {p.value.minConf}%</label>
        <input type="range" min={40} max={95} value={p.value.minConf}
          onChange={e=>set(p,'minConf',+e.target.value)} className="w-full accent-[#f7c46a]" /></div>

      <div><label className={lbl}>Min occurrences — {p.value.minOcc}x</label>
        <input type="range" min={3} max={30} value={p.value.minOcc}
          onChange={e=>set(p,'minOcc',+e.target.value)} className="w-full accent-[#f7c46a]" /></div>

      <div><label className={lbl}>Confidence filter</label>
        <div className="flex gap-1.5 flex-wrap">
          {['All','High (>80%)','Medium'].map(f=>(
            <button key={f} onClick={()=>set(p,'confFilter',f)}
              className="text-[10px] px-2 py-0.5 rounded-lg border font-mono transition-all"
              style={p.value.confFilter===f?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {f}</button>))}
        </div></div>
    </div>
  );
};