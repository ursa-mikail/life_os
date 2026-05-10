import React from 'react';
import type { RhythmsControls } from '../../types/controls';

interface Props { value: RhythmsControls; onChange: (v: RhythmsControls) => void; }
const set = (p: Props, k: keyof RhythmsControls, v: any) => p.onChange({ ...p.value, [k]: v });

export const RhythmsTab: React.FC<Props> = (p) => {
  const color = '#7c6af7';
  const sel = 'w-full bg-muted border border-border rounded-lg px-2 py-1.5 text-xs text-text focus:outline-none cursor-pointer';
  const lbl = 'text-[10px] font-mono text-text-faint uppercase tracking-widest mb-1.5 block';
  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <div className="w-2 h-2 rounded-full" style={{background:color,boxShadow:`0 0 6px ${color}`}} />
        <span className="text-xs font-semibold text-text">Rhythms Controls</span>
      </div>

      <div><label className={lbl}>Metric</label>
        <select className={sel} value={p.value.metric} onChange={e=>set(p,'metric',e.target.value)}>
          {['enjoyment','mood_score','energy','work_hours','sleep_hours','exercise_min'].map(m=>(
            <option key={m} value={m}>{m.replace(/_/g,' ')}</option>))}
        </select></div>

      <div><label className={lbl}>Aggregation</label>
        <select className={sel} value={p.value.aggregation} onChange={e=>set(p,'aggregation',e.target.value)}>
          {['avg','sum','count','max','min'].map(a=><option key={a} value={a}>{a}</option>)}
        </select></div>

      <div><label className={lbl}>Periods — {p.value.periods} days</label>
        <input type="range" min={7} max={180} value={p.value.periods}
          onChange={e=>set(p,'periods',+e.target.value)} className="w-full accent-[#7c6af7]" />
        <div className="flex justify-between text-[9px] text-text-faint font-mono mt-1"><span>7d</span><span>180d</span></div></div>

      <div><label className={lbl}>Cycle sensitivity — {p.value.sensitivity.toFixed(2)}</label>
        <input type="range" min={0.1} max={1} step={0.05} value={p.value.sensitivity}
          onChange={e=>set(p,'sensitivity',+e.target.value)} className="w-full accent-[#7c6af7]" /></div>

      <div><label className={lbl}>Time window</label>
        <div className="flex gap-1.5 flex-wrap">
          {['All Day','Morning','Afternoon','Evening'].map(f=>(
            <button key={f} onClick={()=>set(p,'timeFilter',f)}
              className="text-[10px] px-2 py-0.5 rounded-lg border font-mono transition-all"
              style={p.value.timeFilter===f?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {f}</button>))}
        </div></div>

      <div><label className={lbl}>Day type</label>
        <div className="flex gap-1.5">
          {(['weekday','weekend'] as const).map(f=>(
            <button key={f} onClick={()=>set(p,'weekMetric',f)}
              className="text-[10px] px-2 py-0.5 rounded-lg border font-mono transition-all"
              style={p.value.weekMetric===f?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {f}</button>))}
        </div></div>

      <div><label className={lbl}>Activity filter</label>
        <div className="flex gap-1.5 flex-wrap">
          {['All','Focus','Creative','Social'].map(f=>(
            <button key={f} onClick={()=>set(p,'metricFilter',f)}
              className="text-[10px] px-2 py-0.5 rounded-lg border font-mono transition-all"
              style={p.value.metricFilter===f?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {f}</button>))}
        </div></div>
    </div>
  );
};