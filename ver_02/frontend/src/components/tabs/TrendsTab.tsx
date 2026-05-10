import React from 'react';
import type { TrendsControls } from '../../types/controls';

interface Props { value: TrendsControls; onChange: (v: TrendsControls) => void; }
const set = (p: Props, k: keyof TrendsControls, v: any) => p.onChange({ ...p.value, [k]: v });

export const TrendsTab: React.FC<Props> = (p) => {
  const color = '#6af79a';
  const sel = 'w-full bg-muted border border-border rounded-lg px-2 py-1.5 text-xs text-text focus:outline-none cursor-pointer';
  const lbl = 'text-[10px] font-mono text-text-faint uppercase tracking-widest mb-1.5 block';
  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <div className="w-2 h-2 rounded-full" style={{background:color,boxShadow:`0 0 6px ${color}`}} />
        <span className="text-xs font-semibold text-text">Trends Controls</span>
      </div>

      <div><label className={lbl}>Metric</label>
        <select className={sel} value={p.value.metric} onChange={e=>set(p,'metric',e.target.value)}>
          {['enjoyment','mood_score','sleep_hours','work_hours','exercise_min','screen_time_min'].map(m=>(
            <option key={m} value={m}>{m.replace(/_/g,' ')}</option>))}
        </select></div>

      <div><label className={lbl}>Smoothing window — {p.value.window} days</label>
        <input type="range" min={3} max={30} value={p.value.window}
          onChange={e=>set(p,'window',+e.target.value)} className="w-full accent-[#6af79a]" /></div>

      <div><label className={lbl}>Smoothing method</label>
        <select className={sel} value={p.value.smoothing} onChange={e=>set(p,'smoothing',e.target.value)}>
          {['moving_avg','exponential','loess'].map(m=><option key={m} value={m}>{m}</option>)}
        </select></div>

      <div className="flex items-center justify-between">
        <label className={lbl + ' mb-0'}>14-day forecast</label>
        <button onClick={()=>set(p,'forecast',!p.value.forecast)}
          className="w-10 h-5 rounded-full transition-colors relative flex-shrink-0"
          style={{background:p.value.forecast?'#6af79a':'#2a2a3a'}}>
          <div className="w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all"
            style={{left:p.value.forecast?'22px':'2px'}} /></button></div>

      <div><label className={lbl}>Chart metric filter</label>
        <div className="flex gap-1.5 flex-wrap">
          {['Enjoyment','Sleep','Exercise'].map(f=>(
            <button key={f} onClick={()=>set(p,'metricFilter',f)}
              className="text-[10px] px-2 py-0.5 rounded-lg border font-mono transition-all"
              style={p.value.metricFilter===f?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {f}</button>))}
        </div></div>
    </div>
  );
};