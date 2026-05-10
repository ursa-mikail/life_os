import React from 'react';
import type { CorrelationsControls } from '../../types/controls';

interface Props { value: CorrelationsControls; onChange: (v: CorrelationsControls) => void; }
const set = (p: Props, k: keyof CorrelationsControls, v: any) => p.onChange({ ...p.value, [k]: v });

export const CorrelationsTab: React.FC<Props> = (p) => {
  const color = '#6af7e8';
  const sel = 'w-full bg-muted border border-border rounded-lg px-2 py-1.5 text-xs text-text focus:outline-none cursor-pointer';
  const lbl = 'text-[10px] font-mono text-text-faint uppercase tracking-widest mb-1.5 block';
  const metrics = ['sleep_hours','mood_score','energy_after','work_hours','exercise_min','enjoyment','screen_time_min','caffeine_mg','alcohol_units'];
  const r = 0;
  const rc = color;
  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <div className="w-2 h-2 rounded-full" style={{background:color,boxShadow:`0 0 6px ${color}`}} />
        <span className="text-xs font-semibold text-text">Correlations Controls</span>
      </div>

      <div><label className={lbl}>X axis (cause)</label>
        <select className={sel} value={p.value.metricX} onChange={e=>set(p,'metricX',e.target.value)}>
          {metrics.map(m=><option key={m} value={m}>{m.replace(/_/g,' ')}</option>)}
        </select></div>

      <div><label className={lbl}>Y axis (effect)</label>
        <select className={sel} value={p.value.metricY} onChange={e=>set(p,'metricY',e.target.value)}>
          {metrics.map(m=><option key={m} value={m}>{m.replace(/_/g,' ')}</option>)}
        </select></div>

      <div><label className={lbl}>Lag — {p.value.lag}h</label>
        <input type="range" min={0} max={48} step={3} value={p.value.lag}
          onChange={e=>set(p,'lag',+e.target.value)} className="w-full accent-[#6af7e8]" />
        <div className="flex justify-between text-[9px] text-text-faint font-mono mt-1"><span>0h same-day</span><span>48h</span></div></div>

      <div><label className={lbl}>Direction filter</label>
        <div className="flex gap-1.5 flex-wrap">
          {['All','Positive','Negative'].map(f=>(
            <button key={f} onClick={()=>set(p,'dirFilter',f)}
              className="text-[10px] px-2 py-0.5 rounded-lg border font-mono transition-all"
              style={p.value.dirFilter===f?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {f}</button>))}
        </div></div>
    </div>
  );
};