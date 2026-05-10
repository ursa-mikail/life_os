import React from 'react';
import type { ChaosControls } from '../../types/controls';

interface Props { value: ChaosControls; onChange: (v: ChaosControls) => void; }
const set = (p: Props, k: keyof ChaosControls, v: any) => p.onChange({ ...p.value, [k]: v });

export const ChaosTab: React.FC<Props> = (p) => {
  const color = '#f76a6a';
  const lbl = 'text-[10px] font-mono text-text-faint uppercase tracking-widest mb-1.5 block';
  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <div className="w-2 h-2 rounded-full" style={{background:color,boxShadow:`0 0 6px ${color}`}} />
        <span className="text-xs font-semibold text-text">Chaos Controls</span>
      </div>

      <div><label className={lbl}>Anomaly threshold — {p.value.threshold}</label>
        <input type="range" min={20} max={90} value={p.value.threshold}
          onChange={e=>set(p,'threshold',+e.target.value)} className="w-full accent-[#f76a6a]" />
        <div className="flex justify-between text-[9px] text-text-faint font-mono mt-1"><span>20 low</span><span>90 high</span></div></div>

      <div className="flex items-center justify-between">
        <label className={lbl + ' mb-0'}>Normalize by volume</label>
        <button onClick={()=>set(p,'normalize',!p.value.normalize)}
          className="w-10 h-5 rounded-full transition-colors relative flex-shrink-0"
          style={{background:p.value.normalize?'#f76a6a':'#2a2a3a'}}>
          <div className="w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all"
            style={{left:p.value.normalize?'22px':'2px'}} /></button></div>

      <div><label className={lbl}>Date range</label>
        <div className="flex gap-1.5 flex-wrap">
          {['30 days','60 days','90 days'].map(f=>(
            <button key={f} onClick={()=>set(p,'rangeFilter',f)}
              className="text-[10px] px-2 py-0.5 rounded-lg border font-mono transition-all"
              style={p.value.rangeFilter===f?{background:`${color}20`,color,border:`1px solid ${color}40`}:{color:'#556',border:'1px solid #1e1e2e'}}>
              {f}</button>))}
        </div></div>
    </div>
  );
};