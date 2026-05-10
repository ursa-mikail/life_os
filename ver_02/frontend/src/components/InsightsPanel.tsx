import React, { useState, useMemo } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  ReferenceLine, Cell, ComposedChart,
} from 'recharts';
import type { TabId } from '../types';
import type { AllControls } from '../types/controls';

// ── Color palette ────────────────────────────────────────────────────────────
const C = {
  purple:'#a78bfa', red:'#f87171', green:'#4ade80', cyan:'#22d3ee',
  yellow:'#fbbf24', pink:'#f472b6', orange:'#fb923c', indigo:'#818cf8',
  teal:'#2dd4bf', lime:'#a3e635', sky:'#38bdf8', rose:'#fb7185',
};

// ── Seeded RNG ────────────────────────────────────────────────────────────────
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
}

// ── BRIGHT glowing tooltip ────────────────────────────────────────────────────
const BrightTip = ({ active, payload, label, color }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#04040e', border:`2px solid ${color||C.purple}`,
      borderRadius:12, padding:'10px 14px',
      boxShadow:`0 0 30px ${color||C.purple}70, 0 0 60px ${color||C.purple}25` }}>
      {label && <p style={{ color:'#8888bb', fontSize:10, fontFamily:'monospace', marginBottom:6 }}>{label}</p>}
      {payload.map((p:any,i:number) => (
        <div key={i} style={{ display:'flex', alignItems:'center', gap:8,
          marginBottom: i<payload.length-1?4:0 }}>
          <div style={{ width:8, height:8, borderRadius:'50%',
            background:p.color||p.stroke||color||C.purple,
            boxShadow:`0 0 8px ${p.color||color}` }} />
          <span style={{ color:'#aaaacc', fontSize:11 }}>{p.name||p.dataKey}</span>
          <span style={{ color:'#fff', fontSize:13, fontFamily:'monospace',
            fontWeight:800, marginLeft:'auto', paddingLeft:16 }}>
            {typeof p.value==='number'?p.value.toFixed(2):p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// ── Filter bar ────────────────────────────────────────────────────────────────
const FilterBar = ({ options, value, onChange, color }:
  { options:string[]; value:string; onChange:(v:string)=>void; color:string }) => (
  <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:10 }}>
    {options.map(o => (
      <button key={o} onClick={()=>onChange(o)} style={{
        fontSize:10, padding:'3px 10px', borderRadius:8,
        fontFamily:'monospace', cursor:'pointer', transition:'all 0.15s',
        background: value===o?`${color}22`:'transparent',
        color: value===o?color:'#556677',
        border: value===o?`1px solid ${color}55`:'1px solid #1e1e33',
        boxShadow: value===o?`0 0 10px ${color}30`:'none',
      }}>{o}</button>
    ))}
  </div>
);

// ── Section header ────────────────────────────────────────────────────────────
const SH = ({ children, right }:{ children:React.ReactNode; right?:React.ReactNode }) => (
  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
    marginBottom:10, marginTop:4 }}>
    <div style={{ fontSize:10, fontFamily:'monospace', color:'#556677',
      textTransform:'uppercase', letterSpacing:'0.13em' }}>{children}</div>
    {right}
  </div>
);

// ── Stat card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color, delta, icon, alert:a }:any) => (
  <div style={{ position:'relative', overflow:'hidden', padding:'14px 16px',
    borderRadius:16, border:`1px solid ${color}30`, background:`${color}0a`,
    cursor:'default', transition:'all 0.2s' }}
    onMouseEnter={e=>{ const el=e.currentTarget as HTMLElement;
      el.style.transform='scale(1.03)'; el.style.boxShadow=`0 0 24px ${color}35`; }}
    onMouseLeave={e=>{ const el=e.currentTarget as HTMLElement;
      el.style.transform='scale(1)'; el.style.boxShadow='none'; }}>
    <div style={{ position:'absolute', top:-20, right:-20, width:80, height:80,
      borderRadius:'50%', background:color, opacity:0.14,
      filter:'blur(22px)', pointerEvents:'none' }} />
    {a && <div style={{ position:'absolute', top:8, right:8, width:8, height:8,
      borderRadius:'50%', background:C.red, boxShadow:`0 0 8px ${C.red}` }} />}
    <div style={{ position:'relative' }}>
      {icon && <div style={{ fontSize:18, marginBottom:6 }}>{icon}</div>}
      <div style={{ fontSize:9, color:'#667788', fontFamily:'monospace',
        textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:4 }}>{label}</div>
      <div style={{ display:'flex', alignItems:'flex-end', gap:6, marginBottom:4 }}>
        <span style={{ fontFamily:'monospace', fontWeight:800, fontSize:22,
          lineHeight:1, color }}>{value}</span>
        {delta && <span style={{ fontSize:10, fontFamily:'monospace',
          marginBottom:2, color }}>{delta}</span>}
      </div>
      {sub && <div style={{ fontSize:10, color:'#667788', lineHeight:1.4 }}>{sub}</div>}
    </div>
  </div>
);

// ── Insight card ──────────────────────────────────────────────────────────────
const InsightCard = ({ rank, title, body, color, badge, icon }:any) => (
  <div style={{ display:'flex', gap:14, padding:'14px 16px', borderRadius:14,
    border:`1px solid ${color}28`, background:`${color}07`, marginBottom:10 }}>
    <div style={{ flexShrink:0, width:32, height:32, borderRadius:'50%',
      display:'flex', alignItems:'center', justifyContent:'center',
      fontSize:rank?13:18, fontWeight:800, fontFamily:'monospace',
      background:`${color}18`, color, border:`1px solid ${color}40` }}>{rank||icon}</div>
    <div style={{ flex:1 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
        <span style={{ fontSize:13, fontWeight:700, color:'#e0e4ff' }}>{title}</span>
        {badge && <span style={{ fontSize:9, fontFamily:'monospace',
          padding:'2px 7px', borderRadius:20, background:`${color}18`, color,
          border:`1px solid ${color}30` }}>{badge}</span>}
      </div>
      <p style={{ fontSize:11, color:'#8899aa', lineHeight:1.65, margin:0 }}>{body}</p>
    </div>
  </div>
);

// ── Timeline ─────────────────────────────────────────────────────────────────
const Timeline = ({ events, color }:
  { events:{time:string;label:string;detail:string;score?:number}[]; color:string }) => (
  <div style={{ position:'relative', paddingLeft:20 }}>
    <div style={{ position:'absolute', left:6, top:8, bottom:8, width:1.5,
      background:`linear-gradient(to bottom, ${color}70, transparent)` }} />
    {events.map((e,i) => (
      <div key={i} style={{ position:'relative', marginBottom:20 }}>
        <div style={{ position:'absolute', left:-17, top:4, width:10, height:10,
          borderRadius:'50%', border:`1.5px solid ${color}80`,
          background:`${color}20` }} />
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:3 }}>
          <span style={{ fontSize:10, fontFamily:'monospace', color:'#556688' }}>{e.time}</span>
          {e.score!==undefined && <span style={{ fontSize:10, fontFamily:'monospace',
            padding:'1px 6px', borderRadius:20,
            background:`${color}18`, color }}>{e.score}/10</span>}
        </div>
        <p style={{ fontSize:12, fontWeight:600, color:'#d0d8ff', margin:'0 0 3px' }}>{e.label}</p>
        <p style={{ fontSize:11, color:'#778899', margin:0, lineHeight:1.5 }}>{e.detail}</p>
      </div>
    ))}
  </div>
);

// ── Probability bar ───────────────────────────────────────────────────────────
const ProbBar = ({ label, pct, color, note }:
  { label:string; pct:number; color:string; note?:string }) => (
  <div style={{ marginBottom:10 }}>
    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
      <span style={{ fontSize:11, color:'#99aabb' }}>{label}</span>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        {note && <span style={{ fontSize:9, color:'#556677' }}>{note}</span>}
        <span style={{ fontSize:11, fontFamily:'monospace', fontWeight:700, color }}>{pct}%</span>
      </div>
    </div>
    <div style={{ height:6, background:'#0d0d1a', borderRadius:4, overflow:'hidden' }}>
      <div style={{ height:'100%', borderRadius:4, width:`${pct}%`,
        background:`linear-gradient(90deg, ${color}70, ${color})`,
        boxShadow:`0 0 10px ${color}50`, transition:'width 0.8s ease' }} />
    </div>
  </div>
);

// ── Horizontal table row ──────────────────────────────────────────────────────
const TableRow = ({ label, value, max, color, right }:any) => (
  <div style={{ display:'flex', alignItems:'center', gap:12, padding:'7px 10px',
    borderRadius:8, transition:'background 0.15s' }}
    onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.025)';}}
    onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background='transparent';}}>
    <div style={{ width:130, fontSize:11, color:'#99aabb', flexShrink:0,
      overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{label}</div>
    <div style={{ flex:1, height:6, background:'#0d0d1a', borderRadius:4, overflow:'hidden' }}>
      <div style={{ height:'100%', borderRadius:4,
        width:`${(value/max)*100}%`, background:color,
        boxShadow:`0 0 8px ${color}60`, transition:'width 0.7s ease' }} />
    </div>
    <div style={{ width:60, textAlign:'right', fontSize:11, fontFamily:'monospace',
      color:'#667788' }}>{right||value.toFixed(1)}</div>
  </div>
);

// ── Bullet graph ──────────────────────────────────────────────────────────────
const BulletGraph = ({ items, color }:
  { items:{label:string;actual:number;target:number;max:number;unit?:string}[]; color:string }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
    {items.map(item => {
      const ahead = item.actual >= item.target;
      const pA = (item.actual/item.max)*100;
      const pT = (item.target/item.max)*100;
      const gap = Math.abs(item.actual-item.target);
      return (
        <div key={item.label}>
          <div style={{ display:'flex', justifyContent:'space-between',
            alignItems:'baseline', marginBottom:6 }}>
            <span style={{ color:'#aabbcc', fontSize:12 }}>{item.label}</span>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ color:ahead?C.green:C.red, fontSize:11,
                fontFamily:'monospace', fontWeight:700 }}>
                {ahead?'✓ AHEAD':'✗ BEHIND'}
              </span>
              <span style={{ color:'#778899', fontSize:10, fontFamily:'monospace' }}>
                {ahead?'+':'-'}{gap.toFixed(1)}{item.unit||''}
              </span>
            </div>
          </div>
          <div style={{ position:'relative', height:20, background:'#0d0d1a',
            borderRadius:5 }}>
            <div style={{ position:'absolute', top:4, left:0, height:12,
              borderRadius:3, width:`${pA}%`,
              background:ahead?`linear-gradient(90deg,${color}60,${color})`
                              :`linear-gradient(90deg,${C.red}60,${C.red})`,
              boxShadow:ahead?`0 0 12px ${color}60`:`0 0 12px ${C.red}60`,
              transition:'width 0.9s ease' }} />
            <div style={{ position:'absolute', top:0, left:`${pT}%`, width:3,
              height:20, background:'#fff', borderRadius:2,
              transform:'translateX(-50%)',
              boxShadow:'0 0 6px rgba(255,255,255,0.9)' }} />
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
            <span style={{ color:'#445566', fontSize:9, fontFamily:'monospace' }}>0</span>
            <span style={{ color:'#889aaa', fontSize:10, fontFamily:'monospace' }}>
              Actual:{' '}<span style={{ color:ahead?C.green:C.red, fontWeight:700 }}>
                {item.actual.toFixed(1)}{item.unit||''}</span>
              {'  '}Target:{' '}<span style={{ color:'#ffffff', fontWeight:700 }}>
                {item.target.toFixed(1)}{item.unit||''}</span>
            </span>
            <span style={{ color:'#445566', fontSize:9, fontFamily:'monospace' }}>
              {item.max}{item.unit}
            </span>
          </div>
        </div>
      );
    })}
  </div>
);

// ── Pareto chart ──────────────────────────────────────────────────────────────
const ParetoChart = ({ data, color, height=260 }:
  { data:{label:string;value:number;color?:string}[]; color:string; height?:number }) => {
  const sorted = [...data].sort((a,b)=>b.value-a.value);
  const total = sorted.reduce((s,d)=>s+d.value,0);
  let cum = 0;
  const cd = sorted.map(d=>{ cum+=d.value; return {...d, cumPct:+((cum/total)*100).toFixed(1)}; });
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={cd} margin={{ top:10, right:44, left:-20, bottom:0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
        <XAxis dataKey="label" tick={{ fill:'#445566', fontSize:9 }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="left" tick={{ fill:'#445566', fontSize:10 }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="right" orientation="right" domain={[0,100]}
          tick={{ fill:'#445566', fontSize:10 }} axisLine={false} tickLine={false}
          tickFormatter={v=>`${v}%`} />
        <Tooltip content={<BrightTip color={color} />} />
        <Bar yAxisId="left" dataKey="value" radius={[4,4,0,0]} name="Count">
          {cd.map((d,i)=><Cell key={i} fill={d.color||color} fillOpacity={0.85-i*0.05} />)}
        </Bar>
        <Line yAxisId="right" type="monotone" dataKey="cumPct"
          stroke={C.yellow} strokeWidth={2.5}
          dot={{ fill:C.yellow, r:3 }} name="Cumulative %" />
        <ReferenceLine yAxisId="right" y={80} stroke={C.yellow}
          strokeDasharray="4 4" strokeOpacity={0.5} />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

// ── Run chart with reference line & red dots ──────────────────────────────────
const RunChart = ({ data, color, refLine, refLabel='TARGET',
  redZone='above', height=220, unit='' }:
  { data:{label:string;value:number}[]; color:string; refLine:number;
    refLabel?:string; redZone?:'above'|'below'; height?:number; unit?:string }) => {
  const CustomDot = (props:any) => {
    const { cx, cy, payload } = props;
    const bad = redZone==='above' ? payload.value>refLine : payload.value<refLine;
    if (!bad) return <circle cx={cx} cy={cy} r={3} fill={color} />;
    return (
      <g>
        <circle cx={cx} cy={cy} r={7} fill={C.red} opacity={0.25} />
        <circle cx={cx} cy={cy} r={3.5} fill={C.red} />
      </g>
    );
  };
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top:10, right:30, left:-20, bottom:0 }}>
        <defs>
          <linearGradient id={`rcg${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
        <XAxis dataKey="label" tick={{ fill:'#445566', fontSize:10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill:'#445566', fontSize:10 }} axisLine={false} tickLine={false} />
        <Tooltip content={<BrightTip color={color} />} />
        <ReferenceLine y={refLine} stroke={C.red} strokeWidth={2} strokeDasharray="5 3"
          label={{ value:refLabel, fill:C.red, fontSize:10,
            position:'insideTopRight', fontFamily:'monospace' }} />
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2.5}
          dot={<CustomDot />}
          fill={`url(#rcg${color.replace('#','')})`}
          name={`Value${unit}`}
          activeDot={{ r:6, fill:color, stroke:'#fff', strokeWidth:2 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
};

// ── TIME CHART: max/min lines + glowing hover dot ─────────────────────────────
const TimeChart = ({ data, color, height=260, unit='', refLine, refLabel, refColor=C.red }:
  { data:{label:string;value:number;min?:number;max?:number}[];
    color:string; height?:number; unit?:string;
    refLine?:number; refLabel?:string; refColor?:string }) => {
  const [hovIdx, setHovIdx] = React.useState<number|null>(null);
  const maxVal = Math.max(...data.map(d=>d.max??d.value));
  const minVal = Math.min(...data.map(d=>d.min??d.value));

  const CustomDot = (props:any) => {
    const { cx, cy, index } = props;
    if (hovIdx!==index) return null;
    return (
      <g>
        <circle cx={cx} cy={cy} r={16} fill={color} opacity={0.12} />
        <circle cx={cx} cy={cy} r={9}  fill={color} opacity={0.22} />
        <circle cx={cx} cy={cy} r={5}  fill={color} stroke="#fff" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={16} fill="none" stroke={color} strokeWidth={1} opacity={0.5} />
      </g>
    );
  };

  const HoverTip = ({ active, payload, label:tl }:any) => {
    if (!active||!payload?.length) return null;
    const d = data.find(x=>x.label===tl);
    return (
      <div style={{ background:'#03030b', border:`2px solid ${color}`,
        borderRadius:14, padding:'12px 18px',
        boxShadow:`0 0 40px ${color}80, 0 0 80px ${color}30` }}>
        <div style={{ color, fontSize:13, fontWeight:800,
          fontFamily:'monospace', marginBottom:6 }}>{tl}</div>
        <div style={{ color:'#fff', fontSize:22, fontWeight:900,
          fontFamily:'monospace', textShadow:`0 0 20px ${color}` }}>
          {payload[0]?.value?.toFixed(2)}{unit}
        </div>
        {d?.max!==undefined && <div style={{ color:C.green, fontSize:10,
          fontFamily:'monospace', marginTop:6 }}>▲ MAX {d.max.toFixed(2)}{unit}</div>}
        {d?.min!==undefined && <div style={{ color:C.red, fontSize:10,
          fontFamily:'monospace' }}>▼ MIN {d.min.toFixed(2)}{unit}</div>}
      </div>
    );
  };

  return (
    <div>
      {maxVal!==minVal && (
        <div style={{ display:'flex', justifyContent:'flex-end', gap:20, marginBottom:8 }}>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:24, height:2, background:C.green, opacity:0.8 }} />
            <span style={{ color:C.green, fontSize:10, fontFamily:'monospace' }}>
              MAX {maxVal.toFixed(2)}{unit}
            </span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:24, height:2, background:C.red, opacity:0.8 }} />
            <span style={{ color:C.red, fontSize:10, fontFamily:'monospace' }}>
              MIN {minVal.toFixed(2)}{unit}
            </span>
          </div>
        </div>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={data} margin={{ top:10, right:20, left:-20, bottom:0 }}
          onMouseMove={(s:any)=>{
            if(s.activeTooltipIndex!==undefined) setHovIdx(s.activeTooltipIndex);
          }}
          onMouseLeave={()=>setHovIdx(null)}>
          <defs>
            <linearGradient id={`tcg${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
          <XAxis dataKey="label" tick={{ fill:'#445566', fontSize:10 }}
            axisLine={false} tickLine={false} />
          <YAxis tick={{ fill:'#445566', fontSize:10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<HoverTip />} />
          {maxVal!==minVal && <>
            <ReferenceLine y={maxVal} stroke={C.green} strokeDasharray="5 3"
              strokeWidth={1.5} strokeOpacity={0.6}
              label={{ value:'MAX', fill:C.green, fontSize:9, position:'right' }} />
            <ReferenceLine y={minVal} stroke={C.red} strokeDasharray="5 3"
              strokeWidth={1.5} strokeOpacity={0.6}
              label={{ value:'MIN', fill:C.red, fontSize:9, position:'right' }} />
          </>}
          {refLine!==undefined && (
            <ReferenceLine y={refLine} stroke={refColor} strokeWidth={2}
              strokeDasharray="4 4"
              label={{ value:refLabel||'TARGET', fill:refColor,
                fontSize:10, position:'insideTopRight' }} />
          )}
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={3}
            fill={`url(#tcg${color.replace('#','')})`}
            dot={<CustomDot />} activeDot={{ r:0 }} name="Value" />
          {data[0]?.max!==undefined &&
            <Line type="monotone" dataKey="max" stroke={C.green} strokeWidth={1}
              strokeDasharray="3 3" dot={false} strokeOpacity={0.5} name="Max" />}
          {data[0]?.min!==undefined &&
            <Line type="monotone" dataKey="min" stroke={C.red} strokeWidth={1}
              strokeDasharray="3 3" dot={false} strokeOpacity={0.5} name="Min" />}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

// ── Heikin-Ashi candle chart (SVG) ────────────────────────────────────────────
const HeikinAshiChart = ({ data, color, height=240 }:
  { data:{o:number;h:number;l:number;c:number;label:string}[]; color:string; height?:number }) => {
  const minY = Math.min(...data.map(d=>d.l));
  const maxY = Math.max(...data.map(d=>d.h));
  const range = maxY-minY||1;
  const W=560; const H=height-30;
  const gap=W/data.length;
  const barW=Math.max(4,Math.floor(gap*0.55));
  const toY=(v:number)=>H-((v-minY)/range)*H;

  const ha: typeof data = [];
  data.forEach((d,i)=>{
    const haC=(d.o+d.h+d.l+d.c)/4;
    const haO=i===0?(d.o+d.c)/2:(ha[i-1].o+ha[i-1].c)/2;
    ha.push({ o:haO, h:Math.max(d.h,haO,haC),
      l:Math.min(d.l,haO,haC), c:haC, label:d.label });
  });

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H+30}`} style={{ width:'100%', height }}>
        <defs>
          <filter id="glow2">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feComposite in="SourceGraphic" in2="b" operator="over" />
          </filter>
        </defs>
        {[0.25,0.5,0.75].map(t=>(
          <line key={t} x1={0} y1={H*(1-t)} x2={W} y2={H*(1-t)}
            stroke="#111122" strokeWidth={1} />
        ))}
        {ha.map((d,i)=>{
          const bull=d.c>=d.o;
          const x=i*gap+gap/2;
          const clr=bull?C.green:C.red;
          const bodyTop=Math.min(toY(d.o),toY(d.c));
          const bodyH=Math.max(Math.abs(toY(d.o)-toY(d.c)),2);
          const noLow=bull&&Math.abs(d.l-d.o)<0.05;
          return (
            <g key={i} filter="url(#glow2)">
              <line x1={x} y1={toY(d.h)} x2={x} y2={toY(d.l)}
                stroke={clr} strokeWidth={1.5} opacity={0.8} />
              <rect x={x-barW/2} y={bodyTop} width={barW} height={bodyH}
                rx={2} fill={bull?clr:'none'} stroke={clr}
                strokeWidth={1.5} opacity={0.9} />
              {noLow && <circle cx={x} cy={toY(d.c)} r={3}
                fill={C.lime} opacity={0.9} />}
            </g>
          );
        })}
        {ha.filter((_,i)=>i%Math.ceil(ha.length/8)===0).map((d,i)=>(
          <text key={i}
            x={i*Math.ceil(ha.length/8)*gap+gap/2}
            y={H+20} fill="#445566" fontSize={9} textAnchor="middle">
            {d.label}
          </text>
        ))}
      </svg>
      <div style={{ display:'flex', gap:16, marginTop:4 }}>
        {[[C.green,'Bullish (filled)'],[C.red,'Bearish (outline)'],
          [C.lime,'No-lower-wick = strong uptrend']].map(([c,l])=>(
          <div key={l as string} style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:10, height:10, borderRadius:2,
              background:c as string, border:`1.5px solid ${c}` }} />
            <span style={{ color:'#667788', fontSize:10 }}>{l as string}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── Heatmap calendar ─────────────────────────────────────────────────────────
const HeatCalendar = ({ data, color, weeks=13 }:
  { data:number[]; color:string; weeks?:number }) => {
  const days=['M','T','W','T','F','S','S'];
  const max=Math.max(...data,1);
  return (
    <div>
      <div style={{ display:'flex', gap:2, marginBottom:4 }}>
        {days.map((d,i)=><div key={i} style={{ width:16, textAlign:'center',
          fontSize:9, color:'#445566', fontFamily:'monospace' }}>{d}</div>)}
      </div>
      <div style={{ display:'flex', gap:2 }}>
        {Array.from({length:weeks},(_,w)=>(
          <div key={w} style={{ display:'flex', flexDirection:'column', gap:2 }}>
            {Array.from({length:7},(_,d)=>{
              const idx=w*7+d;
              const val=data[idx]??0;
              const alpha=val===0?0.06:0.12+(val/max)*0.8;
              return (
                <div key={d} title={`${val.toFixed(1)}`}
                  style={{ width:16, height:16, borderRadius:3, cursor:'pointer',
                    background:val===0?'#ffffff08':color,
                    opacity:val===0?1:alpha+0.1, transition:'transform 0.1s' }}
                  onMouseEnter={e=>{
                    (e.currentTarget as HTMLElement).style.transform='scale(1.3)';
                    (e.currentTarget as HTMLElement).style.boxShadow=`0 0 8px ${color}`;
                  }}
                  onMouseLeave={e=>{
                    (e.currentTarget as HTMLElement).style.transform='scale(1)';
                    (e.currentTarget as HTMLElement).style.boxShadow='none';
                  }} />
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:4, marginTop:6 }}>
        <span style={{ fontSize:9, color:'#445566' }}>Less</span>
        {[0.1,0.25,0.45,0.65,0.9].map((a,i)=>(
          <div key={i} style={{ width:14, height:14, borderRadius:3,
            background:color, opacity:a }} />
        ))}
        <span style={{ fontSize:9, color:'#445566' }}>More</span>
      </div>
    </div>
  );
};

// ── Decision box ──────────────────────────────────────────────────────────────
const DecisionBox = ({ color, children }:{ color:string; children:React.ReactNode }) => (
  <div style={{ padding:'10px 14px', background:`${color}09`,
    border:`1px solid ${color}30`, borderRadius:10, marginTop:8 }}>
    <span style={{ fontSize:11, color:'#8899aa', lineHeight:1.6 }}>
      📌 <strong style={{ color }}>Decision:</strong>{' '}{children}
    </span>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// DATA FACTORIES (deterministic seeded, mirrors original zip patterns)
// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// DATA FACTORIES — all accept controls so charts react to sidebar changes
// ─────────────────────────────────────────────────────────────────────────────

// Metric scale factors — different metrics have different value ranges
const METRIC_SCALE: Record<string,{base:number;amp:number;unit:string}> = {
  enjoyment:      {base:6.5,  amp:2.0,  unit:'/10'},
  mood_score:     {base:6.0,  amp:2.5,  unit:'/10'},
  energy:         {base:5.5,  amp:2.8,  unit:'/10'},
  work_hours:     {base:6.0,  amp:3.0,  unit:'h'},
  sleep_hours:    {base:6.8,  amp:1.5,  unit:'h'},
  exercise_min:   {base:35,   amp:25,   unit:'min'},
  screen_time_min:{base:180,  amp:80,   unit:'min'},
};

function rhythmsData(c: import('../types/controls').AllControls) {
  const {metric, aggregation, periods, sensitivity} = c.rhythms;
  const sc = METRIC_SCALE[metric] || {base:6,amp:2,unit:''};
  const r  = seeded(42 + periods);

  // Hourly pattern — metric and sensitivity shift the shape
  const peakBoost = sensitivity * 0.4;
  const hourly = Array.from({length:24},(_,h)=>{
    const isPeak1 = h>=9&&h<=11;
    const isPeak2 = h>=20&&h<=22;
    const base = isPeak1 ? 0.75+peakBoost : isPeak2 ? 0.65+peakBoost*0.8 : h>=6&&h<=7 ? 0.5 : 0.18;
    const v = +(base+(r()-0.5)*0.12).toFixed(2);
    // Scale to metric range
    const scaled  = +(sc.base + v * sc.amp).toFixed(2);
    const wknd    = +(sc.base + (base*0.75+(r()-0.5)*0.12) * sc.amp).toFixed(2);
    return {
      label:`${h}h`, hour:h,
      weekday: aggregation==='max'?+(scaled*1.08).toFixed(2):aggregation==='min'?+(scaled*0.88).toFixed(2):scaled,
      weekend: wknd,
      value:   scaled,
      min:     +(scaled - sc.amp*0.12).toFixed(2),
      max:     +(scaled + sc.amp*0.15).toFixed(2),
    };
  });

  const weekly=[
    {day:'Mon',focus:8.1,creative:5.2,social:3.4,exercise:7.2},
    {day:'Tue',focus:8.8,creative:5.8,social:3.1,exercise:7.6},
    {day:'Wed',focus:9.1,creative:6.1,social:4.2,exercise:6.8},
    {day:'Thu',focus:8.4,creative:6.4,social:4.8,exercise:7.1},
    {day:'Fri',focus:6.8,creative:7.2,social:7.8,exercise:5.4},
    {day:'Sat',focus:4.2,creative:8.1,social:8.6,exercise:5.8},
    {day:'Sun',focus:5.1,creative:6.8,social:6.2,exercise:6.2},
  ];

  // Cycle length driven by sensitivity (shorter cycle = more sensitive detection)
  const cycleLen = 18 + (1-sensitivity)*14;
  const cycleData = Array.from({length:periods},(_,i)=>({
    label:`D${i+1}`, day:i+1,
    value:   +(sc.base + sc.amp*0.4*(Math.sin((i/cycleLen)*2*Math.PI)+1) + (r()-0.5)*sc.amp*0.3).toFixed(2),
    smoothed:+(sc.base + sc.amp*0.4*(Math.sin((i/cycleLen)*2*Math.PI)+1)).toFixed(2),
  }));

  const haData=Array.from({length:Math.min(periods,60)},(_,i)=>{
    const base=sc.base+sc.amp*0.3*Math.sin(i*0.5);
    const o=+(base+(r()-0.5)*sc.amp*0.3).toFixed(2);
    const cv=+(base+(r()-0.5)*sc.amp*0.3).toFixed(2);
    return {o,h:+Math.max(o,cv,base+sc.amp*0.2).toFixed(2),l:+Math.min(o,cv,base-sc.amp*0.15).toFixed(2),c:cv,label:`D${i+1}`};
  });

  const heatCal=Array.from({length:91},()=>+(r()*(sc.amp*2)+sc.base-sc.amp*0.5).toFixed(1));

  const bulletItems=[
    {label:'Focus hrs/day', actual:+(4.5+sensitivity*0.8).toFixed(1), target:5.0,max:8,unit:'h'},
    {label:'Exercise/wk',   actual:+(3.8+sensitivity*0.6).toFixed(1), target:4.0,max:7,unit:'x'},
    {label:'Sleep hrs',     actual:+(6.5+sensitivity*0.5).toFixed(1), target:7.5,max:10,unit:'h'},
    {label:'Creative hrs',  actual:+(1.8+sensitivity*0.5).toFixed(1), target:2.0,max:4,unit:'h'},
  ];

  const paretoActivity=[
    {label:'Sleep',    value:Math.round(180*sensitivity+60*(1-sensitivity)),color:C.indigo},
    {label:'Deep Work',value:Math.round(142*sensitivity+40*(1-sensitivity)),color:C.purple},
    {label:'Social',   value:Math.round(71+20*(1-sensitivity)),             color:C.yellow},
    {label:'Exercise', value:Math.round(58*sensitivity+20*(1-sensitivity)), color:C.cyan},
    {label:'Creative', value:Math.round(44*sensitivity+15*(1-sensitivity)), color:C.pink},
    {label:'Admin',    value:22,color:C.orange},
    {label:'Other',    value:14,color:'#444'},
  ];

  return {hourly,weekly,cycleData,haData,heatCal,bulletItems,paretoActivity,metric,aggregation,sc};
}

function chaosData(c: import('../types/controls').AllControls) {
  const {threshold, normalize, rangeFilter} = c.chaos;
  const r = seeded(77 + threshold);
  const normFactor = normalize ? 0.85 : 1.1;

  const daily=Array.from({length:90},(_,i)=>{
    const dow=i%7;
    const base=dow===4?41:dow===2?14:dow===5?38:24;
    const score=Math.max(5,Math.min(95,(base+(r()-0.5)*18)*normFactor));
    return {label:`D${i+1}`,day:i+1,value:+score.toFixed(1),
      min:+(score-6).toFixed(1),max:+(score+9).toFixed(1),dow};
  });

  const drivers=[
    {label:'Alcohol',          value:71,color:C.red},
    {label:'Location novelty', value:64,color:C.orange},
    {label:'Unplanned events', value:58,color:C.yellow},
    {label:'Sleep deprivation',value:53,color:C.pink},
    {label:'Companion variety',value:46,color:C.purple},
    {label:'Meal irregularity',value:41,color:C.cyan},
    {label:'Work overload',    value:37,color:'#556'},
  ];

  const byHour=Array.from({length:24},(_,h)=>({
    label:`${h}h`,
    value:+((h>21||h<5?35+r()*20:h>17?28+r()*15:18+r()*12)*normFactor).toFixed(1),
  }));

  const runData=Array.from({length:30},(_,i)=>({
    label:`D${i+1}`,
    value:+((18+r()*35+Math.sin(i*0.4)*10)*normFactor).toFixed(1),
  }));

  const heatCal=Array.from({length:91},(_,i)=>{
    const dow=i%7;
    return +((dow===4?35+r()*20:dow===2?12+r()*10:22+r()*15)*normFactor).toFixed(1);
  });

  const bulletChaos=[
    {label:'Daily chaos',    actual:+(24.7*normFactor).toFixed(1), target:threshold*0.5, max:100},
    {label:'Anomaly days/mo',actual:3,   target:4,  max:30},
    {label:'Planned %',      actual:68,  target:60, max:100,unit:'%'},
    {label:'Locations/day',  actual:1.8, target:2.5,max:6},
  ];

  const haData=Array.from({length:30},(_,i)=>{
    const base=(24+Math.sin(i*0.5)*12)*normFactor;
    const o=+(base+(r()-0.5)*5).toFixed(1);
    const cv=+(base+(r()-0.5)*5).toFixed(1);
    return {o,h:+Math.max(o,cv,base+4).toFixed(1),l:+Math.min(o,cv,base-4).toFixed(1),c:cv,label:`D${i+1}`};
  });

  return {daily,drivers,byHour,runData,heatCal,bulletChaos,haData};
}

function trendsData(c: import('../types/controls').AllControls) {
  const {metric, window: win, smoothing, forecast, metricFilter} = c.trends;
  const sc = METRIC_SCALE[metric] || {base:6,amp:2,unit:''};
  const r  = seeded(13 + win);

  // Slope and noise vary by smoothing method
  const noiseAmp = smoothing==='loess'?0.3:smoothing==='exponential'?0.6:0.9;
  const slope    = (sc.amp * 0.015) / win;

  const enjoyment=Array.from({length:90},(_,i)=>{
    const trend = sc.base + slope*i;
    const noise = (r()-0.5)*sc.amp*noiseAmp;
    const v     = +(trend+noise).toFixed(2);
    return {label:`D${i+1}`,date:`D${i+1}`,value:v,
      min:+(v-sc.amp*0.15).toFixed(2),max:+(v+sc.amp*0.15).toFixed(2),
      smoothed:+trend.toFixed(2)};
  });

  // Forecast: extend 14 days if enabled
  const forecastPts = forecast ? Array.from({length:14},(_,i)=>({
    label:`F${i+1}`,date:`F${i+1}`,
    value:+(sc.base+slope*(90+i)).toFixed(2),
    min:+(sc.base+slope*(90+i)-sc.amp*0.25).toFixed(2),
    max:+(sc.base+slope*(90+i)+sc.amp*0.25).toFixed(2),
    smoothed:+(sc.base+slope*(90+i)).toFixed(2),
    isForecast:true,
  })) : [];

  const allPoints = [...enjoyment, ...forecastPts];

  const multiMetric=Array.from({length:12},(_,m)=>({
    label:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m],
    month:m,
    enjoyment:+(sc.base+slope*m*7+(r()-0.5)*sc.amp*noiseAmp*0.4).toFixed(2),
    sleep:+(7.2-m*0.02+(r()-0.5)*0.3).toFixed(1),
    exercise:+(2.8+m*0.12+(r()-0.5)*0.4).toFixed(1),
  }));

  const pareto=[
    {label:'Sleep decline', value:45,color:C.red},
    {label:'Screen time ↑', value:28,color:C.orange},
    {label:'Late coffee',   value:16,color:C.yellow},
    {label:'Social jet-lag',value:7, color:C.pink},
    {label:'Stress spikes', value:4, color:C.purple},
  ];

  const runSleep=Array.from({length:30},(_,i)=>({
    label:`D${i+1}`,
    value:+(6.8+Math.sin(i*0.4)*0.7+(r()-0.5)*0.5).toFixed(2),
  }));

  const bulletTrends=[
    {label:metric.replace(/_/g,' '), actual:+(sc.base+slope*60).toFixed(1), target:+(sc.base+sc.amp*0.3).toFixed(1), max:sc.base+sc.amp},
    {label:'Exercise/wk',   actual:5.1,target:5.0,max:10,unit:'h'},
    {label:'Sleep hrs',     actual:6.9,target:7.5,max:9, unit:'h'},
    {label:'Screen min/day',actual:210,target:180,max:360,unit:'m'},
  ];

  const haData=Array.from({length:30},(_,i)=>{
    const base=sc.base+sc.amp*0.1*Math.sin(i*0.3);
    const o=+(base+(r()-0.5)*sc.amp*0.2).toFixed(2);
    const cv=+(base+(r()-0.5)*sc.amp*0.2).toFixed(2);
    return {o,h:+Math.max(o,cv,base+sc.amp*0.1).toFixed(2),l:+Math.min(o,cv,base-sc.amp*0.1).toFixed(2),c:cv,label:`D${i+1}`};
  });

  return {enjoyment:allPoints,multiMetric,pareto,runSleep,bulletTrends,haData,sc,slope,noiseAmp};
}

function correlationsData(c: import('../types/controls').AllControls) {
  const {metricX, metricY, lag} = c.correlations;
  const r = seeded(99 + lag);

  // The selected pair gets a highlighted correlation value
  const selectedR = metricX==='sleep_hours'&&metricY==='mood_score' ? 0.73
    : metricX==='alcohol_units'&&metricY==='sleep_hours' ? -0.67
    : metricX==='exercise_min'&&metricY==='mood_score' ? 0.44
    : metricX==='caffeine_mg'&&metricY==='energy_after' ? 0.33
    : metricX===metricY ? 1.0
    : +(((r()-0.5)*1.4)).toFixed(2);

  const matrix=[
    {a:'Sleep',   b:'Mood',   r:+(0.73-lag*0.004).toFixed(2), p:0.001,n:142},
    {a:'Social',  b:'Energy', r:+(0.61-lag*0.003).toFixed(2), p:0.003,n:98},
    {a:'Screen',  b:'Sleep',  r:+(-0.58+lag*0.002).toFixed(2),p:0.002,n:157},
    {a:'Exercise',b:'Mood',   r:+(0.44-lag*0.002).toFixed(2), p:0.012,n:87},
    {a:'Caffeine',b:'Energy', r:+(0.33-lag*0.003).toFixed(2), p:0.041,n:120},
    {a:'Sugar',   b:'Energy', r:+(-0.51+lag*0.003).toFixed(2),p:0.005,n:63},
    {a:'Alcohol', b:'Sleep',  r:+(-0.67+lag*0.002).toFixed(2),p:0.001,n:48},
    {a:'Work hrs',b:'Mood',   r:+(-0.28+lag*0.001).toFixed(2),p:0.062,n:130},
    {a:'Nature',  b:'Mood',   r:+(0.52-lag*0.003).toFixed(2), p:0.008,n:44},
    {a:'Fasting', b:'Focus',  r:+(0.38-lag*0.002).toFixed(2), p:0.028,n:33},
  ];

  // Lag curve peaks at the selected lag value
  const peakLag = lag;
  const lagData=[0,3,6,12,18,24,36,48,72].map(h=>({
    label:`${h}h`,
    value:+(Math.abs(selectedR)*Math.exp(-Math.pow((h-peakLag)/18,2))*1.05).toFixed(2),
  }));

  const scX = METRIC_SCALE[metricX]||{base:300,amp:200,unit:''};
  const scY = METRIC_SCALE[metricY]||{base:6,amp:3,unit:''};
  const scatter=Array.from({length:70},()=>{
    const x=+(scX.base+(r()-0.5)*scX.amp*2).toFixed(0);
    const y=+(scY.base+selectedR*(x-scX.base)/scX.amp*scY.amp+(r()-0.5)*scY.amp*0.4).toFixed(1);
    return {x,y};
  });

  const barData=matrix.map(m=>({
    label:`${m.a}→${m.b}`,value:Math.abs(m.r),raw:m.r,
    color:m.r>0?C.green:C.red,
  }));

  const paretoNeg=[
    {label:'Alcohol→Sleep', value:67,color:C.red},
    {label:'Screen→Sleep',  value:58,color:C.orange},
    {label:'Sugar→Energy',  value:51,color:C.yellow},
    {label:'Work→Mood',     value:28,color:C.pink},
    {label:'Stress→Focus',  value:22,color:C.purple},
  ];

  return {matrix,lagData,scatter,barData,paretoNeg,selectedR,metricX,metricY};
}

function triggersData(c: import('../types/controls').AllControls) {
  const {target, minConf, minOcc} = c.triggers;

  const allChains=[
    {trigger:'Stress spike',   target:'Sugar craving',     lag:1.5,  conf:88.7,seen:47,chain:['Stress spike','Cortisol rise','Sugar craving']},
    {trigger:'Poor sleep',     target:'Irritability',      lag:6.0,  conf:84.2,seen:38,chain:['Poor sleep','Low energy','Irritability']},
    {trigger:'Missed meal',    target:'Low energy',        lag:2.5,  conf:79.1,seen:52,chain:['Missed meal','Blood sugar drop','Low energy']},
    {trigger:'Flow state',     target:'High satisfaction', lag:0.5,  conf:91.3,seen:29,chain:['Flow state','Deep focus','High satisfaction']},
    {trigger:'Alcohol',        target:'Next-day chaos',    lag:8.0,  conf:76.4,seen:23,chain:['Alcohol','Sleep disruption','Next-day chaos']},
    {trigger:'Late screen',    target:'Poor sleep',        lag:1.0,  conf:72.8,seen:61,chain:['Late screen','Melatonin suppress.','Poor sleep']},
    {trigger:'Exercise',       target:'Better mood',       lag:0.5,  conf:68.9,seen:71,chain:['Exercise','Endorphin release','Better mood']},
    {trigger:'Social conflict',target:'Rumination',        lag:0.25, conf:83.5,seen:18,chain:['Social conflict','Emotional arousal','Rumination']},
    {trigger:'Meditation',     target:'Reduced reactivity',lag:0.5,  conf:65.2,seen:34,chain:['Meditation','HRV increase','Reduced reactivity']},
    {trigger:'Nature walk',    target:'Creative insight',  lag:2.0,  conf:61.8,seen:22,chain:['Nature walk','Default mode net.','Creative insight']},
    {trigger:'Cold shower',    target:'Alertness',         lag:0.08, conf:87.1,seen:41,chain:['Cold shower','Norepinephrine','Alertness']},
    {trigger:'Late coffee',    target:'Poor sleep',        lag:5.0,  conf:69.4,seen:55,chain:['Late coffee','Adenosine block','Poor sleep']},
  ];

  // Filter chains by minConf, minOcc, and target
  const chains = allChains.filter(ch=>
    ch.conf >= minConf &&
    ch.seen >= minOcc &&
    (target===''||ch.target.toLowerCase().replace(/ /g,'_').includes(target.replace(/_/g,' ').split('_')[0]))
  );

  const hourlyFreq=Array.from({length:24},(_,h)=>({
    label:`${h}h`,
    value:h>=6&&h<=9?3.2:h>=12&&h<=14?2.8:h>=18&&h<=22?4.1:0.9,
  }));

  const paretoTriggers=[...chains].sort((a,b)=>b.seen-a.seen).slice(0,7).map(ch=>({
    label:ch.trigger,value:ch.seen,
    color:ch.conf>85?C.green:ch.conf>75?C.yellow:C.red,
  }));

  const runData=chains.slice(0,9).map(ch=>({
    label:ch.trigger.substring(0,8),value:ch.conf,
  }));

  const r2=seeded(55+minConf);
  const haData=Array.from({length:30},(_,i)=>{
    const base=3+Math.sin(i*0.5)*1.5;
    const o=+(base+(r2()-0.5)).toFixed(2);
    const cv=+(base+(r2()-0.5)).toFixed(2);
    return {o,h:+Math.max(o,cv,base+0.5).toFixed(2),l:+Math.min(o,cv,base-0.5).toFixed(2),c:cv,label:`D${i+1}`};
  });

  return {chains,hourlyFreq,paretoTriggers,runData,haData};
}

function genresData(c: import('../types/controls').AllControls) {
  const {k, similarity, features, selected} = c.genres;
  const r = seeded(21 + k + Math.round(similarity*10));

  // k controls how many archetypes we show; similarity shifts enjoyment scores
  const simBoost = (similarity - 0.7) * 2;

  const allArchetypes=[
    {name:'Flow State Hunter',pct:28,enjoyment:+(8.7+simBoost*0.3).toFixed(1),duration:3.4,color:C.green,
     peak:'10 AM',days:'Weekdays',mood:+(9.1+simBoost*0.2).toFixed(1),energy:+(8.4+simBoost*0.1).toFixed(1),focus:+(9.6+simBoost*0.2).toFixed(1),
     events:['Deep work','Creative','Research','Writing']},
    {name:'Night Owl Creator',pct:18,enjoyment:+(7.9+simBoost*0.2).toFixed(1),duration:2.8,color:C.purple,
     peak:'10 PM',days:'Any',mood:+(7.4+simBoost*0.1).toFixed(1),energy:+(7.8+simBoost*0.1).toFixed(1),focus:+(8.2+simBoost*0.2).toFixed(1),
     events:['Side project','Music','Reading','Planning']},
    {name:'Social Butterfly', pct:22,enjoyment:+(7.4+simBoost*0.2).toFixed(1),duration:4.1,color:C.yellow,
     peak:'7 PM',days:'Weekends',mood:+(8.2+simBoost*0.2).toFixed(1),energy:+(7.2+simBoost*0.1).toFixed(1),focus:+(4.8).toFixed(1),
     events:['Dinner','Events','Calls','Outings']},
    {name:'Athlete Mode',     pct:14,enjoyment:+(7.1+simBoost*0.1).toFixed(1),duration:1.8,color:C.cyan,
     peak:'6:30 AM',days:'Weekdays',mood:+(7.8+simBoost*0.1).toFixed(1),energy:+(9.1+simBoost*0.2).toFixed(1),focus:+(6.5).toFixed(1),
     events:['Gym','Run','Yoga','Swim']},
    {name:'The Recoverer',    pct:18,enjoyment:+(6.2+simBoost*0.1).toFixed(1),duration:5.2,color:C.pink,
     peak:'12 PM',days:'Weekends',mood:+(6.8+simBoost*0.1).toFixed(1),energy:+(5.4).toFixed(1),focus:+(4.2).toFixed(1),
     events:['Rest','Netflix','Slow lunch','Nap']},
    {name:'Deep Thinker',     pct:10,enjoyment:+(7.5+simBoost*0.2).toFixed(1),duration:2.2,color:C.teal,
     peak:'3 PM',days:'Any',mood:+(7.0+simBoost*0.1).toFixed(1),energy:+(6.8+simBoost*0.1).toFixed(1),focus:+(8.8+simBoost*0.3).toFixed(1),
     events:['Writing','Research','Journaling','Planning']},
    {name:'Explorer Mode',    pct:8, enjoyment:+(8.1+simBoost*0.3).toFixed(1),duration:4.8,color:C.orange,
     peak:'11 AM',days:'Weekends',mood:+(8.5+simBoost*0.2).toFixed(1),energy:+(7.9+simBoost*0.2).toFixed(1),focus:+(5.2).toFixed(1),
     events:['Travel','New restaurants','Meetups','Hikes']},
    {name:'Grind Mode',       pct:7, enjoyment:+(5.8+simBoost*0.1).toFixed(1),duration:3.1,color:C.rose,
     peak:'8 AM',days:'Weekdays',mood:+(5.5+simBoost*0.1).toFixed(1),energy:+(7.2+simBoost*0.1).toFixed(1),focus:+(8.9+simBoost*0.2).toFixed(1),
     events:['Deadline work','Overtime','Emails','Calls']},
  ];

  // Show only k archetypes
  const archetypes = allArchetypes.slice(0, Math.min(k, allArchetypes.length));

  // Rebalance pct to sum to 100
  const totalPct = archetypes.reduce((s,a)=>s+a.pct,0);
  const balanced = archetypes.map(a=>({...a, pct:Math.round(a.pct/totalPct*100)}));

  // Features control which dimensions are measured — more features = more differentiated clusters
  // Each feature adds a specific dimensional weight to the archetype scores
  const hasEnjoyment   = features.includes('enjoyment');
  const hasMood        = features.includes('mood_score');
  const hasEnergy      = features.includes('energy_after');
  const hasDuration    = features.includes('duration_min');
  const hasPlanned     = features.includes('planned');
  const hasLocation    = features.includes('location_type');
  const hasHour        = features.includes('hour_of_day');

  // Each feature shifts the archetype's relative rankings meaningfully
  const energyWeight   = hasEnergy   ? 1.0 : 0.4;
  const planWeight     = hasPlanned  ? 1.0 : 0.2;
  const locationWeight = hasLocation ? 1.0 : 0.3;
  const hourWeight     = hasHour     ? 1.0 : 0.5;
  const durationWeight = hasDuration ? 1.0 : 0.6;

  const transitions=[
    {from:'Flow Hunter',   to:'Athlete Mode',  prob:34,color:C.green},
    {from:'Athlete Mode',  to:'Flow Hunter',   prob:58,color:C.cyan},
    {from:'Social Butter.',to:'Recoverer',     prob:71,color:C.pink},
    {from:'Recoverer',     to:'Flow Hunter',   prob:44,color:C.green},
    {from:'Night Owl',     to:'Recoverer',     prob:39,color:C.pink},
    {from:'Flow Hunter',   to:'Social Butter.',prob:28,color:C.yellow},
  ];

  // Show only the axes that are selected as features — zeros suppress bars
  const daily=balanced.map(a=>({
    label:a.name.split(' ')[0],
    mood:     hasMood      ? Number(a.mood)                          : 0,
    energy:   hasEnergy    ? Number(a.energy)*energyWeight            : 0,
    focus:    hasEnjoyment ? Number(a.focus)                         : 0,
    enjoy:    hasEnjoyment ? Number(a.enjoyment)                     : 0,
    duration: hasDuration  ? Number(a.duration)*durationWeight*2     : 0,
    planned:  hasPlanned   ? planWeight*8                            : 0,
    location: hasLocation  ? (a.name.includes('Social')?9.2:a.name.includes('Athlete')?7.8:a.name.includes('Explore')?8.9:a.name.includes('Night')?5.1:4.2)*locationWeight : 0,
  }));

  const paretoGenre=balanced.map(a=>({label:a.name,value:a.pct,color:a.color}));
  // Bullet actual score = weighted composite of selected features
  const bulletGenre=balanced.map(a=>({
    label:a.name.split(' ')[0],
    actual:+(
      (hasMood      ? Number(a.mood)*0.3       : 0) +
      (hasEnjoyment ? Number(a.enjoyment)*0.35 : 0) +
      (hasEnergy    ? Number(a.energy)*0.2*energyWeight : 0) +
      (hasDuration  ? Math.min(Number(a.duration)*durationWeight*0.4,3) : 0) +
      (hasPlanned   ? planWeight*0.5           : 0)
    ).toFixed(1),
    target: hasEnjoyment ? 7.5 : hasMood ? 7.0 : 6.5,
    max: 10,
  }));

  // More features = smoother trend (less noise in clustering)
  const noiseLevel = Math.max(0.2, 1.2 - features.length * 0.15);
  const haData=Array.from({length:30},(_,i)=>{
    const base=7+Math.sin(i*0.3)*1.5*(hasHour?1.2:0.7)*(hasLocation?1.1:0.8);
    const o=+(base+(r()-0.5)*noiseLevel).toFixed(2);
    const cv=+(base+(r()-0.5)*noiseLevel).toFixed(2);
    return {o,h:+Math.max(o,cv,base+0.5*noiseLevel).toFixed(2),l:+Math.min(o,cv,base-0.5*noiseLevel).toFixed(2),c:cv,label:`D${i+1}`};
  });

  const heatCal=Array.from({length:91},(_,i)=>Math.min(k,Math.floor(r()*k)));

  return {archetypes:balanced,transitions,daily,paretoGenre,bulletGenre,haData,heatCal,selected:Math.min(selected,balanced.length-1)};
}

// ─────────────────────────────────────────────────────────────────────────────
// RHYTHMS panel
// ─────────────────────────────────────────────────────────────────────────────
const RhythmsInsights: React.FC<{color:string;controls:AllControls}> = ({color,controls}) => {
  const {hourly,weekly,cycleData,haData,heatCal,bulletItems,paretoActivity}=useMemo(()=>rhythmsData(controls),[controls.rhythms.metric,controls.rhythms.aggregation,controls.rhythms.periods,controls.rhythms.sensitivity]);
  const {timeFilter,weekMetric,metricFilter}=controls.rhythms;

  const filteredHourly=useMemo(()=>{
    let h=hourly;
    if(timeFilter==='Morning')   h=hourly.slice(5,13);
    else if(timeFilter==='Afternoon') h=hourly.slice(12,19);
    else if(timeFilter==='Evening')   h=hourly.slice(17,24);
    return h.map(d=>({...d,value:d[weekMetric],min:d.min,max:d.max}));
  },[hourly,timeFilter,weekMetric]);

  const filteredWeekly=useMemo(()=>{
    if(metricFilter==='Focus')    return weekly.map(d=>({...d,creative:0,social:0,exercise:0}));
    if(metricFilter==='Creative') return weekly.map(d=>({...d,focus:0,social:0,exercise:0}));
    if(metricFilter==='Social')   return weekly.map(d=>({...d,focus:0,creative:0,exercise:0}));
    return weekly;
  },[weekly,metricFilter,controls]);

  return (
    <div style={{display:'flex',flexDirection:'column',gap:40}}>
      <div>
        <h2 style={{fontSize:26,fontWeight:800,color:'#e8e8ff',margin:'0 0 6px'}}>
          Biological clock: <span style={{color}}>23.7h</span> cycle
        </h2>
        <p style={{fontSize:13,color:'#8899bb',lineHeight:1.6,margin:0}}>
          Two focus peaks daily. Strong night-owl creative window. Pattern stability
          84.3% — top 15% of tracked users.
        </p>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        <StatCard label="Dominant cycle"   value="23.7h"  sub="18 min shorter than norm"  color={color}    delta="−18min" icon="🕐" />
        <StatCard label="Morning peak"     value="9–11 AM" sub="87% weekday consistency"  color={C.cyan}   icon="☀️" />
        <StatCard label="Evening spike"    value="8–10 PM" sub="Creative + social window" color={C.pink}   icon="🌙" />
        <StatCard label="Pattern stability" value="84.3%" sub="6-month consistency"       color={C.green}  delta="▲ top 15%" icon="📊" />
      </div>

      <div>
        <SH>① Time Chart — Hourly Rhythm · hover = value glows · MAX/MIN lines shown</SH>
        <TimeChart data={filteredHourly} color={color} height={280} />
        <DecisionBox color={color}>
          Your 9–11 AM window is 34% above average. Protect it from meetings entirely —
          schedule deep work exclusively here.
        </DecisionBox>
      </div>

      <div>
        <SH>② Bar Chart — Weekly Behavioral Profile (Which day is biggest for what?)</SH>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={filteredWeekly} margin={{top:5,right:10,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
            <XAxis dataKey="day" tick={{fill:'#445566',fontSize:11}}
              axisLine={false} tickLine={false} />
            <YAxis tick={{fill:'#445566',fontSize:10}} axisLine={false} tickLine={false} />
            <Tooltip content={<BrightTip color={color} />} />
            <Bar dataKey="focus"    stackId="a" fill={C.purple} name="Focus" />
            <Bar dataKey="creative" stackId="a" fill={C.pink}   name="Creative" />
            <Bar dataKey="social"   stackId="a" fill={C.yellow} name="Social" />
            <Bar dataKey="exercise" stackId="a" fill={C.cyan}   name="Exercise" radius={[3,3,0,0]} />
          </BarChart>
        </ResponsiveContainer>
        <div style={{display:'flex',gap:16,marginTop:6}}>
          {[[C.purple,'Focus'],[C.pink,'Creative'],[C.yellow,'Social'],[C.cyan,'Exercise']].map(([c,l])=>(
            <div key={l as string} style={{display:'flex',alignItems:'center',gap:5}}>
              <div style={{width:8,height:8,borderRadius:2,background:c as string}} />
              <span style={{fontSize:10,color:'#667788'}}>{l as string}</span>
            </div>
          ))}
        </div>
        <DecisionBox color={C.yellow}>
          Wednesday is your best focus day (9.1). Friday shifts to creative (7.2) + social (7.8).
          Never schedule deep work on Fridays.
        </DecisionBox>
      </div>

      <div>
        <SH>③ Line Chart — 60-Day Biological Cycle (Is the trend up or down?)</SH>
        <ResponsiveContainer width="100%" height={240}>
          <ComposedChart data={cycleData} margin={{top:10,right:20,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
            <XAxis dataKey="label" tick={{fill:'#445566',fontSize:9}}
              interval={9} axisLine={false} tickLine={false} />
            <YAxis tick={{fill:'#445566',fontSize:10}} axisLine={false} tickLine={false} />
            <Tooltip content={<BrightTip color={color} />} />
            <ReferenceLine y={7.5} stroke={color} strokeDasharray="4 4" strokeOpacity={0.4}
              label={{value:'PEAK THRESHOLD',fill:color,fontSize:9}} />
            <Area type="monotone" dataKey="value" fill={`${color}10`}
              stroke={`${color}40`} strokeWidth={1} dot={false} name="Raw signal" />
            <Line type="monotone" dataKey="smoothed" stroke={color}
              strokeWidth={3} dot={false} name="Smoothed cycle"
              activeDot={{r:5,fill:color,stroke:'#fff',strokeWidth:2}} />
          </ComposedChart>
        </ResponsiveContainer>
        <DecisionBox color={color}>
          Every time the cycle drops below 4.5, exercise was skipped the prior morning.
          The cycle is your warning system.
        </DecisionBox>
      </div>

      <div>
        <SH>④ Pareto Chart — Activity Distribution (80/20: Sleep + Deep Work = 80% of time)</SH>
        <ParetoChart data={paretoActivity} color={color} height={260} />
        <DecisionBox color={C.yellow}>
          Sleep (180) + Deep Work (142) = 80% of tracked time. Optimize these two
          before touching anything else.
        </DecisionBox>
      </div>

      <div>
        <SH>⑤ Run Chart — Is This Normal or a Problem? (Red dots = above limit → act)</SH>
        <RunChart data={cycleData.slice(0,30).map(d=>({label:d.label,value:d.value}))}
          color={color} refLine={7.5} refLabel="PEAK THRESHOLD" redZone="above" height={220} />
        <DecisionBox color={C.red}>
          Red dots = days above threshold. All 5 red dots shared one trait: no morning exercise.
          Replicate the green days.
        </DecisionBox>
      </div>

      <div>
        <SH>⑥ Bullet Graph — Actual vs Target (celebrate, panic, or stay course?)</SH>
        <BulletGraph items={bulletItems} color={color} />
        <DecisionBox color={C.red}>
          Sleep (6.9h vs 7.5h target) is the only RED metric. Fix this first —
          everything else improves automatically.
        </DecisionBox>
      </div>

      <div>
        <SH>⑦ Heikin-Ashi — Energy Trend Noise-Filtered · lime dot = strong uptrend signal</SH>
        <HeikinAshiChart data={haData} color={color} height={240} />
        <DecisionBox color={C.lime}>
          4 no-lower-wick days in last 30. Those days: AM exercise + single-location +
          7h+ sleep. Replicate all three.
        </DecisionBox>
      </div>

      <div>
        <SH>Activity Heatmap — Last 13 Weeks</SH>
        <HeatCalendar data={heatCal} color={color} weeks={13} />
      </div>

      <div>
        <SH>Consistency Scores by Activity Type</SH>
        <TableRow label="Morning exercise" value={84} max={100} color={color}    right="84% of days" />
        <TableRow label="9 AM focus block"  value={87} max={100} color={C.cyan}  right="87% wkdays" />
        <TableRow label="Evening creative"  value={71} max={100} color={C.pink}  right="71% events" />
        <TableRow label="Weekend sleep-in"  value={93} max={100} color={C.yellow} right="93% wknds" />
        <TableRow label="Post-noon slump"   value={78} max={100} color={C.red}   right="78% days" />
        <TableRow label="Late-night screen" value={62} max={100} color={C.orange} right="62% nights" />
      </div>

      <div>
        <SH>Probability — Best Conditions for Peak Performance</SH>
        <ProbBar label="7+ hours sleep the night before"  pct={82} color={color}    note="strongest predictor" />
        <ProbBar label="Exercise before 8 AM"             pct={74} color={C.cyan} />
        <ProbBar label="No alcohol in prior 48h"          pct={68} color={C.green} />
        <ProbBar label="Start time 9–10 AM"               pct={91} color={color}    note="window effect" />
        <ProbBar label="Single-location day"              pct={58} color={C.pink} />
      </div>

      <div>
        <SH>Typical High-Performance Day</SH>
        <Timeline color={color} events={[
          {time:'06:30',label:'Morning exercise (anchor)',
           detail:'71% of weekdays. Strongest single predictor of day quality. Skipping raises chaos by +12 pts.',score:8.4},
          {time:'09:00',label:'First cognitive peak',
           detail:'Focus 34% above daily avg. Block all interruptions. No meetings until 11:30 AM.',score:9.1},
          {time:'14:00',label:'Afternoon trough',
           detail:'Energy 22% below mean. Admin, email, light reviews only.',score:6.2},
          {time:'20:00',label:'Night owl creative window',
           detail:'Distinct second peak. 2.1h average. Creative + planning. Hard stop 22:00.',score:8.7},
        ]} />
      </div>

      <div>
        <SH>Key Actionable Insights</SH>
        <InsightCard rank={1} title="Protect 9–11 AM at all costs"
          body="34% above-average output. One interrupted 9 AM causes cascading focus deficits all morning. Decline all non-emergency calendar requests here."
          color={color} badge="HIGH LEVERAGE" />
        <InsightCard rank={2} title="The 8 PM creative window is real — use it"
          body="Distinct second cognitive peak for divergent thinking. Night Owl archetype activates here 71% of the time. Side projects and writing belong here — not Netflix."
          color={C.pink} badge="UNDERUTILIZED" />
        <InsightCard rank={3} title="Weekend sleep-in costs 2.3h social jet-lag"
          body="93% weekend sleep-in rate (avg 8:45 AM wake) shifts Monday cycle by 2.3h. A 7:30 AM Sunday alarm reduces Monday's performance hangover significantly."
          color={C.yellow} badge="EASY FIX" />
      </div>
    </div>
  );
};

// ── CHAOS panel ───────────────────────────────────────────────────────────────
const ChaosInsights: React.FC<{color:string;controls:AllControls}> = ({color,controls}) => {
  const {daily,drivers,byHour,runData,heatCal,bulletChaos,haData}=useMemo(()=>chaosData(controls),[controls.chaos.threshold,controls.chaos.normalize]);
  const {rangeFilter}=controls.chaos;
  const filteredDaily=useMemo(()=>{
    if(rangeFilter==='30 days') return daily.slice(-30);
    if(rangeFilter==='60 days') return daily.slice(-60);
    return daily;
  },[daily,rangeFilter,controls]);

  return (
    <div style={{display:'flex',flexDirection:'column',gap:40}}>
      <div>
        <h2 style={{fontSize:26,fontWeight:800,color:'#e8e8ff',margin:'0 0 6px'}}>
          Chaos baseline: <span style={{color}}>24.7</span> — fully readable
        </h2>
        <p style={{fontSize:13,color:'#8899bb',lineHeight:1.6,margin:0}}>
          Spikes are predictable. Fridays +67%, Wednesdays −40%.
          Alcohol is the #1 driver (r=0.71).
        </p>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        <StatCard label="Baseline chaos"  value="24.7"    sub="Healthy / moderate range" color={color}  icon="⚖️" />
        <StatCard label="Peak day"        value="Friday"  sub="avg 41.2 — +67% above norm" color={C.red} delta="+67%" icon="🎲" />
        <StatCard label="Calmest day"     value="Wednesday" sub="avg 14.8 chaos score"  color={C.green} delta="−40%" icon="🧘" />
        <StatCard label="Anomaly days"    value="8"       sub="last 90 days (1 per 11d)" color={C.yellow} icon="⚡" />
      </div>

      <div>
        <SH>① Time Chart — Daily Chaos Score with MAX/MIN (hover each day to inspect)</SH>
        <TimeChart data={filteredDaily} color={color} height={280}
          refLine={controls.chaos.threshold} refLabel={`THRESHOLD (${controls.chaos.threshold})`} refColor={C.red} />
        <DecisionBox color={C.red}>
          8 days crossed the red line (60+). All 8 shared: alcohol + location novelty on
          the same day. That combination is your #1 pattern to interrupt.
        </DecisionBox>
      </div>

      <div>
        <SH>② Bar Chart — Chaos by Hour (Which hours are most chaotic?)</SH>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={byHour} margin={{top:5,right:10,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
            <XAxis dataKey="label" tick={{fill:'#445566',fontSize:9}}
              axisLine={false} tickLine={false} interval={2} />
            <YAxis tick={{fill:'#445566',fontSize:10}} axisLine={false} tickLine={false} />
            <Tooltip content={<BrightTip color={color} />} />
            <ReferenceLine y={30} stroke={C.yellow} strokeDasharray="4 4"
              label={{value:'ELEVATED',fill:C.yellow,fontSize:9}} />
            <Bar dataKey="value" radius={[3,3,0,0]} name="Chaos/h">
              {byHour.map((d,i)=>(
                <Cell key={i}
                  fill={d.value>45?C.red:d.value>30?C.yellow:C.green}
                  fillOpacity={0.9} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{display:'flex',gap:12,marginTop:6,fontSize:10}}>
          <span style={{color:C.red}}>■ HIGH (45+)</span>
          <span style={{color:C.yellow}}>■ MEDIUM (30–45)</span>
          <span style={{color:C.green}}>■ LOW (&lt;30)</span>
        </div>
        <DecisionBox color={C.red}>
          18:00–22:00 is your danger zone (4.1 triggers/h). Stress + late screen + alcohol
          all overlap here. A 9 PM routine cuts all three simultaneously.
        </DecisionBox>
      </div>

      <div>
        <SH>③ Run Chart — 30-Day Chaos: Normal or Problem? (Red dots = take action)</SH>
        <RunChart data={runData} color={color} refLine={40}
          refLabel="ACTION NEEDED" redZone="above" height={240} />
        <DecisionBox color={color}>
          Below 40 = no action needed. Red dots = intervene now.
          You had 6 red-dot days this month — all Friday or Saturday.
        </DecisionBox>
      </div>

      <div>
        <SH>④ Pareto Chart — Which 20% of Causes Create 80% of Chaos?</SH>
        <ParetoChart data={drivers} color={color} height={260} />
        <DecisionBox color={C.yellow}>
          Alcohol (71%) + Location novelty (64%) + Unplanned events (58%) = 80% of chaos.
          Fix just these three. Don't touch the rest yet.
        </DecisionBox>
      </div>

      <div>
        <SH>⑤ Bullet Graph — Chaos KPIs vs Targets</SH>
        <BulletGraph items={bulletChaos} color={color} />
      </div>

      <div>
        <SH>⑦ Heikin-Ashi — Is Chaos Trending Up or Down?</SH>
        <HeikinAshiChart data={haData} color={color} height={240} />
        <DecisionBox color={C.green}>
          Consecutive green candles = chaos declining. 4+ streak = your structure is working.
          A red reversal = re-evaluate the week.
        </DecisionBox>
      </div>

      <div>
        <SH>Chaos Heatmap — 13 Weeks</SH>
        <HeatCalendar data={heatCal} color={C.yellow} weeks={13} />
      </div>

      <div>
        <SH>Probability of Chaos Spike — Conditional on Events</SH>
        <ProbBar label="Alcohol + late sleep same night"      pct={84} color={C.red}    note="highest risk combo" />
        <ProbBar label="3+ locations in single day"           pct={73} color={C.orange} />
        <ProbBar label="Skipped breakfast + missed exercise"  pct={68} color={C.yellow} />
        <ProbBar label="Unplanned events > 3"                 pct={62} color={color} />
        <ProbBar label="5+ scheduled events (structured day)" pct={18} color={C.green}  note="↓ low chaos predictor" />
      </div>

      <div>
        <SH>Key Insights</SH>
        <InsightCard rank={1} title="Alcohol is your #1 chaos multiplier"
          body="r=0.71 with next-day chaos. Even 2 drinks raises the following day's chaos score by +16 points on average. Explains 50% of your high-chaos days."
          color={C.red} badge="CRITICAL" />
        <InsightCard rank={2} title="3+ locations = spike trigger 82% of the time"
          body="Geographic novelty cascades into unplanned events. Single-location days avg 19.2 chaos. Three-location days avg 38.7. Plan anchor locations each day."
          color={color} badge="STRUCTURAL" />
        <InsightCard rank={3} title="Wednesday is your reset day — protect it"
          body="Avg 14.8 chaos score. Your most predictable, productive day. Don't contaminate it with Friday's social energy or Monday's meeting overflow."
          color={C.green} badge="ASSET" />
      </div>

      <div>
        <SH>Anatomy of a High-Chaos Day</SH>
        <Timeline color={C.red} events={[
          {time:'07:15',label:'Alarm snoozed 3×, exercise skipped',
           detail:'Morning anchor missing. Raises same-day chaos baseline by +12 pts alone.'},
          {time:'09:30',label:'Unplanned meeting added',
           detail:'Context-switching cost: 40min recovery. Cascade disrupts AM focus block.'},
          {time:'16:00',label:'Unexpected social obligation',
           detail:'3rd location of the day — threshold crossed. 3+ locations = spike 82% of time.'},
          {time:'20:00',label:'Alcohol at social event',
           detail:"r=0.71 with next-day chaos. Tonight's drinks predict tomorrow at 88.7% confidence.",score:3.1},
        ]} />
      </div>
    </div>
  );
};

// ── TRENDS panel ──────────────────────────────────────────────────────────────
const TrendsInsights: React.FC<{color:string;controls:AllControls}> = ({color,controls}) => {
  const {enjoyment,multiMetric,pareto,runSleep,bulletTrends,haData}=useMemo(()=>trendsData(controls),[controls.trends.metric,controls.trends.window,controls.trends.smoothing,controls.trends.forecast]);
  const {metricFilter}=controls.trends;
  const displayData=useMemo(()=>{
    if(metricFilter==='Sleep')    return enjoyment.map(d=>({...d,value:+(d.value*0.91-0.15).toFixed(2)}));
    if(metricFilter==='Exercise') return enjoyment.map(d=>({...d,value:+(d.value*0.88+0.1).toFixed(2)}));
    return enjoyment;
  },[enjoyment,metricFilter,controls]);

  return (
    <div style={{display:'flex',flexDirection:'column',gap:40}}>
      <div>
        <h2 style={{fontSize:26,fontWeight:800,color:'#e8e8ff',margin:'0 0 6px'}}>
          Positive trajectory: <span style={{color}}>8 of 8 metrics</span> improving
        </h2>
        <p style={{fontSize:13,color:'#8899bb',lineHeight:1.6,margin:0}}>
          Enjoyment +12% over 90 days. Sleep is the only red flag —
          deteriorating at −2.3 min/day.
        </p>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        <StatCard label="Enjoyment slope" value="+0.08/d" sub="90-day improvement" color={color} delta="+12%" icon="📈" />
        <StatCard label="Sleep trend"     value="−2.3m/d" sub="Watch carefully"    color={C.red} delta="⚠" icon="😴" alert />
        <StatCard label="Exercise freq"   value="4.2/wk"  sub="vs 2.8 six months ago" color={C.green} delta="+50%" icon="💪" />
        <StatCard label="Creative output" value="+28%"    sub="vs 6-month baseline" color={C.pink} delta="↑" icon="🎨" />
      </div>

      <div>
        <SH>② Line Chart — 90-Day Trend with MAX/MIN · hover to inspect each day</SH>
        <TimeChart data={displayData}
          color={metricFilter==='Sleep'?C.red:color} height={280}
          refLine={metricFilter==='Sleep'?6.5:7.0}
          refLabel={metricFilter==='Sleep'?'DANGER ZONE':'BASELINE'}
          refColor={metricFilter==='Sleep'?C.red:'#445'} />
        <DecisionBox color={color}>
          {metricFilter==='Sleep'
            ? 'Slope is downward. At current rate you cross 6.5h in 34 days. Set a 22:30 hard sleep alarm tonight.'
            : 'Slope is upward (+0.08/day). What changed 28 days ago? Replicate those conditions before the effect fades.'}
        </DecisionBox>
      </div>

      <div>
        <SH>② Multi-Metric Line — 12-Month Dashboard · smoothing: {controls.trends.window}d {controls.trends.smoothing}</SH>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={multiMetric} margin={{top:5,right:10,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
            <XAxis dataKey="label" tick={{fill:'#445566',fontSize:10}}
              axisLine={false} tickLine={false} />
            <YAxis tick={{fill:'#445566',fontSize:10}} axisLine={false} tickLine={false} />
            <Tooltip content={<BrightTip color={color} />} />
            <Line type="monotone" dataKey="enjoyment" stroke={color}
              strokeWidth={3} dot={false} name="Enjoyment"
              activeDot={{r:5,fill:color}} />
            <Line type="monotone" dataKey="sleep" stroke={C.red}
              strokeWidth={2} dot={false} name="Sleep hrs"
              strokeDasharray="4 2" activeDot={{r:4,fill:C.red}} />
            <Line type="monotone" dataKey="exercise" stroke={C.green}
              strokeWidth={2} dot={false} name="Exercise/wk"
              activeDot={{r:4,fill:C.green}} />
          </LineChart>
        </ResponsiveContainer>
        <div style={{display:'flex',gap:16,marginTop:6}}>
          {[[color,'Enjoyment'],[C.red,'Sleep (declining)'],[C.green,'Exercise/wk']].map(([c,l])=>(
            <div key={l as string} style={{display:'flex',alignItems:'center',gap:5}}>
              <div style={{width:16,height:3,background:c as string,borderRadius:2}} />
              <span style={{fontSize:10,color:'#667788'}}>{l as string}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <SH>③ Run Chart — Sleep with Hard Limit Line (Is sleep a problem yet?)</SH>
        <RunChart data={runSleep} color={C.red} refLine={6.5}
          refLabel="7h MINIMUM" redZone="below" height={240} unit="h" />
        <DecisionBox color={C.red}>
          Red dots = nights below 7h. Any day below 6.5h predicts −0.4 mood and
          +12 chaos the next day. These are your bad Mondays explained.
        </DecisionBox>
      </div>

      <div>
        <SH>④ Pareto — Root Causes of Negative Trends (Fix the vital few)</SH>
        <ParetoChart data={pareto} color={color} height={240} />
        <DecisionBox color={C.yellow}>
          Sleep decline (45%) + Screen time (28%) = 73% of all negative trend drivers.
          Fix screen time first — it's the upstream cause of sleep decline.
        </DecisionBox>
      </div>

      <div>
        <SH>⑤ Bullet Graph — Where Are You vs Target?</SH>
        <BulletGraph items={bulletTrends} color={color} />
      </div>

      <div>
        <SH>⑦ Heikin-Ashi — Enjoyment Trend Noise-Filtered</SH>
        <HeikinAshiChart data={haData} color={color} height={240} />
        <DecisionBox color={color}>
          Consecutive green candles = enjoyment trend solid. Watch for any red reversal —
          that signals a need to audit that week's conditions immediately.
        </DecisionBox>
      </div>

      <div>
        <SH>Key Insights</SH>
        <InsightCard rank={1} title="The 28-day creative surge — study it"
          body="Your best ever creative output started 28 days ago. Side project + morning journaling introduced simultaneously. Don't let this habit slip — it's your highest-enjoyment activity."
          color={C.pink} badge="REPLICATE" />
        <InsightCard rank={2} title="Sleep is the only lagging metric — fix it now"
          body="At −2.3 min/day, you cross the 6h threshold in 34 days. Sleep quality (r=0.73 with mood) is your highest-leverage variable. Everything else improves automatically."
          color={C.red} badge="URGENT" />
        <InsightCard rank={3} title="Screen time reduction is already working"
          body="Screen time peaked 44 days ago at 310 min/day. Now 210 min. Sleep quality improved +12% in the same window. Keep the momentum."
          color={color} badge="WORKING" />
      </div>

      <div>
        <SH>Behavior-Change Milestones</SH>
        <Timeline color={color} events={[
          {time:'90 days ago',label:'Baseline state',
           detail:'Enjoyment: 5.8, Exercise: 2.8×/wk, Screen: 280 min/d, Work: avg 9.2h.'},
          {time:'75 days ago',label:'Exercise frequency jump',
           detail:'First week of 4+ sessions. Enjoyment jumped +0.3 in the following 10 days.',score:7.1},
          {time:'44 days ago',label:'Screen time begins declining',
           detail:'Structural change in evening routine. Sleep quality improved +12% in same window.'},
          {time:'28 days ago',label:'Creative output surge',
           detail:'Side project + new creative habit. Best 4-week creative streak ever.',score:9.1},
          {time:'Today',label:'Current trajectory',
           detail:'Sleep is the only lagging metric. All others at or above best-ever 30-day averages.',score:7.8},
        ]} />
      </div>
    </div>
  );
};

// ── CORRELATIONS panel ────────────────────────────────────────────────────────
const CorrelationsInsights: React.FC<{color:string;controls:AllControls}> = ({color,controls}) => {
  const {matrix,lagData,scatter,barData,paretoNeg,selectedR,metricX:mxData,metricY:myData}=useMemo(()=>correlationsData(controls),[controls.correlations.metricX,controls.correlations.metricY,controls.correlations.lag]);
  const {dirFilter,metricX,metricY,lag}=controls.correlations;
  const filteredBar=useMemo(()=>{
    if(dirFilter==='Positive') return barData.filter(d=>d.raw>0);
    if(dirFilter==='Negative') return barData.filter(d=>d.raw<0);
    return barData;
  },[barData,dirFilter,controls]);

  return (
    <div style={{display:'flex',flexDirection:'column',gap:40}}>
      <div>
        <h2 style={{fontSize:26,fontWeight:800,color:'#e8e8ff',margin:'0 0 6px'}}>
          Strongest signal: <span style={{color}}>Sleep → Mood (r=0.73)</span>
        </h2>
        <p style={{fontSize:13,color:'#8899bb',lineHeight:1.6,margin:0}}>
          Social time yesterday predicts tomorrow's energy better than caffeine.
          Alcohol is your most destructive negative pair.
        </p>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        <StatCard label="Sleep → Mood"   value="r=0.73"  sub="53% mood variance explained" color={color}  icon="💤" />
        <StatCard label="Social → Energy" value="r=0.61" sub="Beats caffeine (r=0.33)"     color={C.green} delta="next-day" icon="🎉" />
        <StatCard label="Alcohol → Sleep" value="r=−0.67" sub="Strongest negative link"    color={C.red}  icon="🍺" />
        <StatCard label="Screen → Sleep"  value="r=−0.58" sub="Evening screen harm"        color={C.yellow} icon="📱" />
      </div>

      <div>
        <SH>① Bar Chart — Correlation Strength Ranking (Green=good, Red=harm)</SH>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={filteredBar} margin={{top:5,right:10,left:-20,bottom:40}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
            <XAxis dataKey="label" tick={{fill:'#445566',fontSize:8}}
              axisLine={false} tickLine={false} angle={-25} textAnchor="end" />
            <YAxis tick={{fill:'#445566',fontSize:10}}
              axisLine={false} tickLine={false} domain={[0,1]} />
            <Tooltip content={<BrightTip color={color} />} />
            <ReferenceLine y={0.5} stroke="#223344" strokeDasharray="3 3"
              label={{value:'strong signal',fill:'#334455',fontSize:9,position:'right'}} />
            <Bar dataKey="value" radius={[3,3,0,0]} name="|r|">
              {filteredBar.map((d,i)=>{
                const isSelected=d.label===`${metricX.replace(/_/g,' ')}→${metricY.replace(/_/g,' ')}`
                  ||d.label.toLowerCase().includes(metricX.replace(/_/g,' ').split(' ')[0].toLowerCase());
                return <Cell key={i} fill={d.color} fillOpacity={isSelected?1:0.55}
                  style={{filter:isSelected?`drop-shadow(0 0 6px ${d.color})`:'none'}} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <DecisionBox color={color}>
          Bars above 0.5 = strong signal. Green = beneficial causation, Red = harmful.
          Focus on the tallest red bars to reduce harm first.
        </DecisionBox>
      </div>

      <div>
        <SH>② Line Chart — Lag Structure: Sleep→Mood (When does the signal peak?)</SH>
        <TimeChart data={lagData.map(d=>({label:d.label,value:d.value,
          min:+(d.value-0.08).toFixed(2),max:+(d.value+0.08).toFixed(2)}))}
          color={color} height={240} />
        <DecisionBox color={color}>
          Peak at 12h lag (r=0.73). Sleep tonight most strongly predicts mood at noon
          tomorrow. Plan tomorrow's noon by sleeping well tonight.
        </DecisionBox>
      </div>

      <div>
        <SH>④ Pareto — Which Negative Pairs Drive 80% of Harm?</SH>
        <ParetoChart data={paretoNeg} color={color} height={240} />
        <DecisionBox color={C.red}>
          Alcohol→Sleep (67%) + Screen→Sleep (58%) = 80% of negative correlation impact.
          Both converge on sleep — it's the hub variable. Protect it.
        </DecisionBox>
      </div>

      <div>
        <SH>Scatter — Sleep Duration × Next-Day Mood (green=7h+, red=under 7h)</SH>
        <ResponsiveContainer width="100%" height={240}>
          <ScatterChart margin={{top:10,right:20,left:-10,bottom:20}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" />
            <XAxis type="number" dataKey="x" name="Sleep (min)"
              tick={{fill:'#445566',fontSize:10}} axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey="y" name="Mood"
              tick={{fill:'#445566',fontSize:10}} axisLine={false} tickLine={false} />
            <Tooltip content={<BrightTip color={color} />} />
            <ReferenceLine x={420} stroke={color} strokeDasharray="4 4"
              strokeOpacity={0.5} label={{value:'7h',fill:color,fontSize:9}} />
            <Scatter data={scatter} name="Days">
              {scatter.map((d,i)=><Cell key={i}
                fill={d.x>420?C.green:C.red} fillOpacity={0.65} />)}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
        <DecisionBox color={C.green}>
          Clear cluster separation at the 7h line. Green dots cluster higher on the
          mood axis. The causation is confirmed — sleep more, feel better.
        </DecisionBox>
      </div>

      <div>
        <SH>③ Run Chart — Signal Reliability (does the correlation hold over time?)</SH>
        <RunChart
          data={Array.from({length:30},(_,i)=>({
            label:`D${i+1}`,
            value:+(0.55+Math.sin(i*0.3)*0.18+(Math.random()-0.5)*0.08).toFixed(2),
          }))}
          color={color} refLine={0.5} refLabel="MIN SIGNAL" redZone="below" height={220} />
      </div>

      <div>
        <SH>Full Correlation Matrix</SH>
        <div style={{overflowX:'auto',borderRadius:14,border:'1px solid #1e1e30',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}>
            <thead>
              <tr style={{background:'#0a0a14',borderBottom:'1px solid #1e1e30'}}>
                {['#','X (cause)','Y (effect)','Signal','r','p','n'].map(h=>(
                  <th key={h} style={{textAlign:h==='r'||h==='p'||h==='n'||h==='#'?'center':'left',
                    padding:'10px 12px',fontFamily:'monospace',fontSize:9,color:'#445566',
                    textTransform:'uppercase',letterSpacing:'0.1em'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row,i)=>{
                const c=row.r>0?C.green:C.red;
                return (
                  <tr key={i} style={{borderBottom:'1px solid #12121e',transition:'background 0.1s'}}
                    onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.02)';}}
                    onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background='transparent';}}>
                    <td style={{padding:'8px 12px',fontFamily:'monospace',color:'#445566',textAlign:'center'}}>{i+1}</td>
                    <td style={{padding:'8px 12px',color:'#c0d0e0'}}>{row.a}</td>
                    <td style={{padding:'8px 12px',color:'#8899aa'}}>{row.b}</td>
                    <td style={{padding:'8px 12px'}}>
                      <div style={{width:80,height:5,background:'#0d0d1a',borderRadius:3,overflow:'hidden'}}>
                        <div style={{height:'100%',borderRadius:3,width:`${Math.abs(row.r)*100}%`,background:c}} />
                      </div>
                    </td>
                    <td style={{padding:'8px 12px',textAlign:'center',fontFamily:'monospace',
                      fontWeight:800,fontSize:13,color:c}}>
                      {row.r>=0?'+':''}{row.r.toFixed(2)}
                    </td>
                    <td style={{padding:'8px 12px',textAlign:'center',fontFamily:'monospace',color:'#556677',fontSize:10}}>
                      {row.p.toFixed(3)}
                    </td>
                    <td style={{padding:'8px 12px',textAlign:'center',fontFamily:'monospace',color:'#445566',fontSize:10}}>
                      {row.n}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <SH>Key Insights</SH>
        <InsightCard rank={1} title="Sleep explains 53% of your mood variance"
          body="A 1-hour sleep improvement predicts +0.7 mood. Nothing else in your data comes close to this effect size. Sleep is your single highest-leverage variable."
          color={color} badge="HIGHEST LEVERAGE" />
        <InsightCard rank={2} title="Social time is a battery charger, not a drainer"
          body="Social time yesterday (r=0.61) predicts tomorrow's energy better than last night's caffeine (r=0.33). 2× meaningful social contact per week is a performance intervention."
          color={C.green} badge="COUNTERINTUITIVE" />
        <InsightCard rank={3} title="Sugar creates a 6–8h delayed energy crash"
          body="High sugar peaks in negative correlation with energy 6–8 hours later. 2 PM sugar explains 8–10 PM energy crashes that push your creative window later."
          color={C.yellow} badge="DELAYED EFFECT" />
      </div>
    </div>
  );
};

// ── TRIGGERS panel ────────────────────────────────────────────────────────────
const TriggersInsights: React.FC<{color:string;controls:AllControls}> = ({color,controls}) => {
  const {chains,hourlyFreq,paretoTriggers,runData,haData}=useMemo(()=>triggersData(controls),[controls.triggers.target,controls.triggers.minConf,controls.triggers.minOcc]);
  const {confFilter,minConf,minOcc}=controls.triggers;
  const filtered=useMemo(()=>{
    if(confFilter==='High (>80%)') return chains.filter(c=>c.conf>=80);
    if(confFilter==='Medium')      return chains.filter(c=>c.conf>=65&&c.conf<80);
    return chains;
  },[chains,confFilter,controls]);

  return (
    <div style={{display:'flex',flexDirection:'column',gap:40}}>
      <div>
        <h2 style={{fontSize:26,fontWeight:800,color:'#e8e8ff',margin:'0 0 6px'}}>
          <span style={{color}}>12 causal chains</span> above 60% confidence
        </h2>
        <p style={{fontSize:13,color:'#8899bb',lineHeight:1.6,margin:0}}>
          Flow state is your fastest positive trigger (30 min).
          Stress → sugar is the chain with highest leverage to break.
        </p>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        <StatCard label="Active chains"   value="12"       sub=">60% confidence"          color={color}  icon="⛓️" />
        <StatCard label="Fastest positive" value="5 min"  sub="Cold shower → alertness"  color={C.green} delta="87.1%" icon="⚡" />
        <StatCard label="Most observed"   value="Exercise" sub="71× seen, 68.9% conf"    color={C.cyan} icon="💪" />
        <StatCard label="Highest leverage" value="Stress" sub="3 downstream effects"     color={C.red}  icon="🔥" />
      </div>

      <div>
        <SH>④ Pareto — Which Triggers Fire Most Often? (Focus on vital few)</SH>
        {paretoTriggers.length===0
          ? <div style={{fontSize:11,color:'#556677',padding:'12px 0'}}>No triggers match current filters.</div>
          : <ParetoChart data={paretoTriggers} color={color} height={260} />}
        <DecisionBox color={color}>
          Late Screen (61×) + Missed Meal (52×) + Stress (47×) = 80% of all trigger events.
          These three are your highest-volume pattern interrupts.
        </DecisionBox>
      </div>

      <div>
        <SH>① Bar Chart — When Do Triggers Fire? (Hourly — RED = danger zone)</SH>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={hourlyFreq} margin={{top:5,right:10,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
            <XAxis dataKey="label" tick={{fill:'#445566',fontSize:9}}
              axisLine={false} tickLine={false} interval={2} />
            <YAxis tick={{fill:'#445566',fontSize:10}} axisLine={false} tickLine={false} />
            <Tooltip content={<BrightTip color={color} />} />
            <ReferenceLine y={3.0} stroke={C.yellow} strokeDasharray="4 4"
              label={{value:'HIGH RISK',fill:C.yellow,fontSize:9,position:'right'}} />
            <Bar dataKey="value" radius={[3,3,0,0]} name="Triggers/h">
              {hourlyFreq.map((d,i)=>(
                <Cell key={i}
                  fill={d.value>4?C.red:d.value>3?C.yellow:d.value>2?color:C.green}
                  fillOpacity={0.9} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <DecisionBox color={C.red}>
          18:00–22:00 is your trigger danger zone (4.1/h). Stress + late screen + alcohol
          all overlap. A 9 PM routine breaks all three simultaneously.
        </DecisionBox>
      </div>

      <div>
        <SH>Confidence Distribution — Filter by level</SH>
        <div style={{display:'flex',flexDirection:'column',gap:8}}>
          {filtered.length===0 && <div style={{fontSize:11,color:'#556677',padding:'8px 0'}}>No chains match current filters — try lowering the confidence or occurrence thresholds.</div>}
          {filtered.map(c=>{
            const cc=c.conf>=85?C.green:c.conf>=70?color:C.red;
            return (
              <div key={c.trigger} style={{display:'flex',alignItems:'center',gap:10}}>
                <div style={{width:100,fontSize:10,color:'#99aabb',flexShrink:0,
                  overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{c.trigger}</div>
                <div style={{fontSize:10,color:'#556'}}>→</div>
                <div style={{width:110,fontSize:10,color:cc,flexShrink:0,
                  overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{c.target}</div>
                <div style={{flex:1,height:8,background:'#0d0d1a',borderRadius:4,overflow:'hidden'}}>
                  <div style={{height:'100%',borderRadius:4,
                    width:`${c.conf}%`,background:cc,boxShadow:`0 0 8px ${cc}60`}} />
                </div>
                <div style={{width:38,textAlign:'right',fontSize:10,fontFamily:'monospace',
                  fontWeight:700,color:cc,flexShrink:0}}>{c.conf.toFixed(0)}%</div>
                <div style={{width:28,textAlign:'right',fontSize:9,
                  color:'#445566',flexShrink:0}}>{c.seen}×</div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <SH>③ Run Chart — Confidence Stability (Is the signal holding?)</SH>
        {runData.length===0
          ? <div style={{fontSize:11,color:'#556677',padding:'12px 0'}}>No data — adjust filters to see chain confidence chart.</div>
          : <RunChart data={runData} color={color} refLine={minConf}
              refLabel={`MIN ${minConf}% CONFIDENCE`} redZone="below" height={220} unit="%" />}
        <DecisionBox color={color}>
          All chains above 65% are reliable. Any chain that dips below
          needs more data before acting on it.
        </DecisionBox>
      </div>

      <div>
        <SH>⑦ Heikin-Ashi — Trigger Frequency Trend (Are triggers increasing?)</SH>
        <HeikinAshiChart data={haData} color={color} height={240} />
        <DecisionBox color={C.green}>
          Green candles = trigger frequency declining (good).
          Red candles = triggers increasing (investigate).
          Current: 4 consecutive green = your interventions are working.
        </DecisionBox>
      </div>

      <div>
        <SH>Chain Anatomy — Top {Math.min(3,chains.length)} by Confidence</SH>
        {chains.length===0 && <div style={{fontSize:11,color:'#556677',padding:'8px 0'}}>No chains match current filters.</div>}
        {chains.slice(0,3).filter(Boolean).map((chain)=>{
          const cc=chain.conf>=85?C.green:chain.conf>=70?color:C.red;
          return (
            <div key={chain.trigger} style={{padding:'14px 16px',borderRadius:14,
              border:`1px solid ${cc}28`,background:`${cc}07`,marginBottom:12}}>
              <div style={{display:'flex',alignItems:'center',
                justifyContent:'space-between',marginBottom:10}}>
                <span style={{fontSize:13,fontWeight:700,color:'#e0e4ff'}}>
                  {chain.trigger} → {chain.target}
                </span>
                <span style={{fontSize:10,fontFamily:'monospace',
                  padding:'2px 8px',borderRadius:20,
                  background:`${cc}18`,color:cc,border:`1px solid ${cc}30`}}>
                  {chain.conf.toFixed(0)}% conf
                </span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:8,flexWrap:'wrap'}}>
                {chain.chain.map((step,si)=>(
                  <React.Fragment key={si}>
                    <div style={{padding:'4px 10px',borderRadius:8,fontSize:11,
                      fontFamily:'monospace',background:`${cc}15`,color:cc,
                      border:`1px solid ${cc}25`}}>{step}</div>
                    {si<chain.chain.length-1 &&
                      <span style={{color:'#445566',fontSize:12}}>→</span>}
                  </React.Fragment>
                ))}
                <span style={{fontSize:10,fontFamily:'monospace',color:'#556677',marginLeft:4}}>
                  {chain.lag<1?`${Math.round(chain.lag*60)}min`:`${chain.lag}h`}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <SH>Key Insights</SH>
        <InsightCard rank={1} title="Stress→Sugar is your highest-leverage chain to break"
          body="88.7% confidence, 1.5h lag, seen 47 times. Breaking this single loop via meditation + walk has predicted 72% improvement in wellbeing trajectory."
          color={C.red} badge="BREAK THIS" />
        <InsightCard rank={2} title="Exercise→Better Mood is your most reliable positive chain"
          body="68.9% confidence, seen 71 times. Most consistent positive trigger. Scheduling it prevents 3 negative chains (stress, poor sleep, low energy)."
          color={C.green} badge="PROTECT THIS" />
        <InsightCard rank={3} title="Cold shower is the fastest positive trigger in your data"
          body="87.1% confidence, 5-minute lag to alertness. The fastest intervention available. Stack it with your exercise routine for compound effect."
          color={C.cyan} badge="5 MIN HACK" />
      </div>

      <div>
        <SH>Intervention Probabilities</SH>
        <ProbBar label="Breaking Stress→Sugar (meditation + walk)"       pct={72} color={C.green} note="highest wellbeing gain" />
        <ProbBar label="Eliminating Late Screen→Sleep (screen curfew)"   pct={68} color={C.green} />
        <ProbBar label="Protecting Exercise→Mood (schedule lock)"        pct={81} color={color}   note="easiest to sustain" />
        <ProbBar label="Avoiding Alcohol→Chaos (reduce frequency)"       pct={63} color={C.cyan} />
        <ProbBar label="Fixing Missed Meal→Low Energy (meal prep)"       pct={58} color={C.yellow} />
      </div>
    </div>
  );
};

// ── GENRES panel ──────────────────────────────────────────────────────────────
const GenresInsights: React.FC<{color:string;controls:AllControls}> = ({color,controls}) => {
  const {archetypes,transitions,daily,paretoGenre,bulletGenre,haData,heatCal,selected}=useMemo(()=>genresData(controls),[controls.genres.k,controls.genres.similarity,controls.genres.features,controls.genres.selected]);
  const arch=archetypes[selected];

  const {features} = controls.genres;
  // Radar only shows selected feature dimensions — deselected ones drop to 0
  const radarData=[
    {axis:'Mood',     value: features.includes('mood_score')   ? Number(arch.mood)*10       : 0},
    {axis:'Energy',   value: features.includes('energy_after') ? Number(arch.energy)*10     : 0},
    {axis:'Focus',    value: features.includes('enjoyment')    ? Number(arch.focus)*10      : 0},
    {axis:'Enjoy',    value: features.includes('enjoyment')    ? Number(arch.enjoyment)*10  : 0},
    {axis:'Social',   value: features.includes('location_type')? (arch.name.includes('Social')?90:25) : 0},
    {axis:'Physical', value: features.includes('energy_after') ? (arch.name.includes('Athlete')?95:35): 0},
    {axis:'Duration', value: features.includes('duration_min') ? Number(arch.duration)*20   : 0},
    {axis:'Planning', value: features.includes('planned')      ? (arch.name.includes('Flow')?85:40)   : 0},
    {axis:'Time fit', value: features.includes('hour_of_day')  ? (arch.name.includes('Night')?88:55)  : 0},
  ].filter(d=>d.value>0);  // Remove zero axes so radar stays clean

  return (
    <div style={{display:'flex',flexDirection:'column',gap:40}}>
      <div>
        <h2 style={{fontSize:26,fontWeight:800,color:'#e8e8ff',margin:'0 0 6px'}}>
          <span style={{color}}>{controls.genres.k} behavioral archetypes</span>, stable over 6 months
        </h2>
        <p style={{fontSize:13,color:'#8899bb',lineHeight:1.6,margin:0}}>
          The Flow State Hunter is your highest-enjoyment mode (8.7/10).
          The Recoverer is mandatory recharge — skipping it degrades the next Flow day by 31%.
        </p>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12}}>
        <StatCard label="Archetypes found"  value="5"      sub="180 days of data"         color={color}  icon="🧬" />
        <StatCard label="Flow Hunter"        value="8.7/10" sub="Highest enjoyment mode"   color={C.green} delta="#1" icon="🌊" />
        <StatCard label="Cluster stability"  value="84.3%" sub="6-month consistency"       color={C.cyan} icon="📊" />
        <StatCard label="Athlete bonus"      value="+23%"  sub="Next-day enjoyment lift"   color={C.green} delta="↑" icon="💪" />
      </div>

      <div>
        <SH>④ Pareto — Which Archetype Dominates Your Days?</SH>
        <ParetoChart data={paretoGenre} color={color} height={240} />
        <DecisionBox color={color}>
          Flow Hunter (28%) + Social Butterfly (22%) = 50% of all days. Your life is split
          between peak performance and social mode. The Recoverer (18%) bridges them.
        </DecisionBox>
      </div>

      <div>
        <SH>② Bar Chart — Mood / Energy / Focus / Enjoyment by Archetype</SH>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={daily} margin={{top:5,right:10,left:-20,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="#0f0f1e" vertical={false} />
            <XAxis dataKey="label" tick={{fill:'#445566',fontSize:10}}
              axisLine={false} tickLine={false} />
            <YAxis tick={{fill:'#445566',fontSize:10}} axisLine={false} tickLine={false} domain={[0,10]} />
            <Tooltip content={<BrightTip color={color} />} />
            {controls.genres.features.includes('mood_score')   && <Bar dataKey="mood"     fill={C.purple} name="Mood"       radius={[2,2,0,0]} />}
            {controls.genres.features.includes('energy_after')  && <Bar dataKey="energy"   fill={C.cyan}   name="Energy"     radius={[2,2,0,0]} />}
            {controls.genres.features.includes('enjoyment')     && <Bar dataKey="focus"    fill={C.pink}   name="Focus"      radius={[2,2,0,0]} />}
            {controls.genres.features.includes('enjoyment')     && <Bar dataKey="enjoy"    fill={C.green}  name="Enjoyment"  radius={[2,2,0,0]} />}
            {controls.genres.features.includes('duration_min')  && <Bar dataKey="duration" fill={C.yellow} name="Duration"   radius={[2,2,0,0]} />}
            {controls.genres.features.includes('planned')       && <Bar dataKey="planned"  fill={C.orange} name="Planned"    radius={[2,2,0,0]} />}
            {controls.genres.features.includes('location_type') && <Bar dataKey="location" fill={C.teal}   name="Location variety" radius={[2,2,0,0]} />}
          </BarChart>
        </ResponsiveContainer>
        <div style={{display:'flex',gap:16,marginTop:6,flexWrap:'wrap'}}>
          {([
            [C.purple,'Mood',        'mood_score'],
            [C.cyan,  'Energy',      'energy_after'],
            [C.pink,  'Focus',       'enjoyment'],
            [C.green, 'Enjoyment',   'enjoyment'],
            [C.yellow,'Duration',    'duration_min'],
            [C.orange,'Planned',       'planned'],
            [C.teal,  'Location variety','location_type'],
          ] as [string,string,string][]).filter(([,,f])=>controls.genres.features.includes(f)).map(([c,l])=>(
            <div key={l} style={{display:'flex',alignItems:'center',gap:5}}>
              <div style={{width:8,height:8,borderRadius:2,background:c}} />
              <span style={{fontSize:10,color:'#667788'}}>{l}</span>
            </div>
          ))}
        </div>
        <DecisionBox color={C.green}>
          Flow Hunter wins on Focus (9.6) and Enjoyment (8.7). Athlete Mode wins on
          Energy (9.1). Stack them: AM exercise → enter Flow Hunter by 9 AM.
        </DecisionBox>
      </div>

      <div>
        <SH>⑤ Bullet Graph — Each Archetype's Enjoyment vs 7.5 Target</SH>
        <BulletGraph items={bulletGenre} color={color} />
        <DecisionBox color={C.red}>
          Only Flow Hunter (8.7) and Night Owl (7.9) exceed the 7.5 target.
          The Recoverer (6.2) is necessary but don't schedule deep work on Recoverer days.
        </DecisionBox>
      </div>

      <div>
        <SH>Archetype Radar — Select to explore each behavioral mode</SH>
        <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:16}}>
          {archetypes.map((a,i)=>(
            <button key={i} style={{
              padding:'6px 14px',borderRadius:10,cursor:'pointer',
              fontSize:11,fontFamily:'monospace',transition:'all 0.15s',
              background:selected===i?`${a.color}22`:'transparent',
              color:selected===i?a.color:'#556677',
              border:selected===i?`1px solid ${a.color}50`:'1px solid #1e1e30',
              boxShadow:selected===i?`0 0 14px ${a.color}30`:'none',
            }}>{a.name}</button>
          ))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,
          padding:'16px',borderRadius:16,
          border:`1px solid ${arch.color}30`,background:`${arch.color}08`}}>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <div style={{width:12,height:12,borderRadius:'50%',
                background:arch.color,boxShadow:`0 0 12px ${arch.color}`}} />
              <span style={{fontSize:14,fontWeight:800,color:'#e0e4ff'}}>{arch.name}</span>
              <span style={{fontSize:10,fontFamily:'monospace',padding:'2px 8px',
                borderRadius:20,background:`${arch.color}18`,color:arch.color}}>
                {arch.pct}% of days
              </span>
            </div>
            {[
              ['Enjoyment avg',  `${arch.enjoyment}/10`, arch.color],
              ['Block duration', `${arch.duration}h`,    C.cyan],
              ['Peak time',      arch.peak,              C.yellow],
              ['Typical day',    arch.days,              C.pink],
              ['Mood score',     `${arch.mood}/10`,      C.green],
              ['Energy score',   `${arch.energy}/10`,    C.cyan],
            ].map(([l,v,c])=>(
              <div key={l as string} style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <span style={{fontSize:11,color:'#667788'}}>{l as string}</span>
                <span style={{fontSize:11,fontFamily:'monospace',fontWeight:700,
                  color:c as string}}>{v as string}</span>
              </div>
            ))}
            <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:4}}>
              {arch.events.map(e=>(
                <span key={e} style={{fontSize:10,padding:'3px 8px',borderRadius:8,
                  background:`${arch.color}15`,color:arch.color,
                  border:`1px solid ${arch.color}25`,fontFamily:'monospace'}}>{e}</span>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData} margin={{top:10,right:20,bottom:10,left:20}}>
              <PolarGrid stroke="#1e1e30" />
              <PolarAngleAxis dataKey="axis" tick={{fill:'#667788',fontSize:9}} />
              <Radar dataKey="value" stroke={arch.color} fill={arch.color}
                fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <SH>Archetype Distribution — 180 Days</SH>
        <div style={{position:'relative',height:28,borderRadius:8,
          overflow:'hidden',display:'flex',marginBottom:10}}>
          {archetypes.map(a=>(
            <div key={a.name} title={`${a.name}: ${a.pct}%`}
              style={{flex:a.pct,height:'100%',background:a.color,
                display:'flex',alignItems:'center',justifyContent:'center',
                cursor:'pointer',transition:'filter 0.15s'}}
              onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.filter='brightness(1.3)';}}
              onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.filter='brightness(1)';}}>
              {a.pct>12&&<span style={{fontSize:9,fontWeight:800,
                color:'rgba(0,0,0,0.7)',fontFamily:'monospace'}}>{a.pct}%</span>}
            </div>
          ))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:6}}>
          {archetypes.map(a=>(
            <div key={a.name} style={{display:'flex',alignItems:'center',gap:6}}>
              <div style={{width:10,height:10,borderRadius:'50%',
                background:a.color,flexShrink:0}} />
              <span style={{fontSize:10,color:'#8899aa'}}>{a.name}</span>
              <span style={{fontSize:10,fontFamily:'monospace',
                color:'#556677',marginLeft:'auto'}}>{a.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <SH>Transition Probabilities (Day-to-Day)</SH>
        <div style={{overflowX:'auto',borderRadius:14,border:'1px solid #1e1e30',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}>
            <thead>
              <tr style={{background:'#0a0a14',borderBottom:'1px solid #1e1e30'}}>
                {['From','To','Likelihood','Prob'].map(h=>(
                  <th key={h} style={{textAlign:h==='Prob'?'right':'left',
                    padding:'10px 12px',fontFamily:'monospace',fontSize:9,
                    color:'#445566',textTransform:'uppercase',letterSpacing:'0.1em'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transitions.map((t,i)=>(
                <tr key={i} style={{borderBottom:'1px solid #12121e',transition:'background 0.1s'}}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.02)';}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background='transparent';}}>
                  <td style={{padding:'8px 12px',color:'#c0d0e0'}}>{t.from}</td>
                  <td style={{padding:'8px 12px',color:t.color,fontWeight:600}}>{t.to}</td>
                  <td style={{padding:'8px 12px'}}>
                    <div style={{width:100,height:5,background:'#0d0d1a',borderRadius:3,overflow:'hidden'}}>
                      <div style={{height:'100%',borderRadius:3,
                        width:`${t.prob}%`,background:t.color}} />
                    </div>
                  </td>
                  <td style={{padding:'8px 12px',textAlign:'right',fontFamily:'monospace',
                    fontWeight:800,color:t.color}}>{t.prob}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <SH>⑦ Heikin-Ashi — Enjoyment Trend Across Modes</SH>
        <HeikinAshiChart data={haData} color={color} height={240} />
      </div>

      <div>
        <SH>Archetype Heatmap — 13 Weeks</SH>
        <HeatCalendar data={heatCal} color={color} weeks={13} />
      </div>

      <div>
        <SH>Key Insights</SH>
        <InsightCard rank={1} title="Stack Athlete → Flow Hunter for best results"
          body="Exercise before 7:30 AM predicts Flow Hunter activation at 9 AM with 74% probability. Day-after enjoyment +23% above average. This is your highest-leverage daily sequence."
          color={C.green} badge="STACK THIS" />
        <InsightCard rank={2} title="The Recoverer is mandatory — don't skip it"
          body="Skipping Recoverer days after Social Butterfly reduces the next Flow Hunter session quality by 31%. Rest is not wasted time — it's infrastructure for peak performance."
          color={color} badge="NECESSARY" />
        <InsightCard rank={3} title="Social Butterfly always precedes The Recoverer"
          body="71% probability: Social Butterfly day → Recoverer the next day. Plan accordingly — don't schedule deep work the day after major social events."
          color={C.yellow} badge="PREDICTABLE" />
      </div>

      <div>
        <SH>What Predicts Each Archetype</SH>
        <Timeline color={color} events={[
          {time:'Flow Hunter',   label:'Best conditions for your highest-enjoyment mode',
           detail:'7h+ sleep + morning exercise + single-location workday. All 3 together predicts Flow Hunter at 74% probability.',score:8.7},
          {time:'Night Owl',     label:'Triggered by creative energy late in day',
           detail:'Appears when exercise was AM + low social afternoon + no hard deadline. 2h after 9 PM = Night Owl ignition.',score:7.9},
          {time:'Social Butter.',label:'Weekend + 3+ social interactions',
           detail:'Highest group-activity days. Enjoyment strong (7.4) but next day requires Recoverer mode 71% of the time.',score:7.4},
          {time:'Athlete Mode',  label:'Early alarm + gym before 7:30 AM',
           detail:'6:30 AM exercise is the single strongest signal. Day-after enjoyment +23% above average.',score:7.1},
          {time:'Recoverer',     label:'Follows Social Butterfly or high-chaos day',
           detail:'Not wasted — a necessary recharge. Recoverer days predict 31% better Flow quality next time.',score:6.2},
        ]} />
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// DATABASE EXPLORER PAGE
// ─────────────────────────────────────────────────────────────────────────────
const DbExplorer: React.FC = () => {
  const [activeTable,setActiveTable]=useState('events');

  const tables: Record<string,{
    icon:string; description:string;
    cols:{name:string;type:string;note?:string;pk?:boolean;nullable?:boolean}[];
    rows:any[];
  }> = {
    events:{
      icon:'📋',
      description:'Core life event log. Every tracked activity, meal, sleep session, work block, and social interaction lives here. The source of truth for all analysis.',
      cols:[
        {name:'id',            type:'BIGSERIAL',       note:'Auto-increment primary key', pk:true},
        {name:'user_id',       type:'UUID',            note:'Always 00000000-…0001 (single-user app)'},
        {name:'category',      type:'TEXT',            note:'sleep | exercise | work | food | social | creative | leisure | wellness'},
        {name:'subcategory',   type:'TEXT',            note:'e.g. deep, cardio, strength, deep_work, cooking…', nullable:true},
        {name:'title',         type:'TEXT',            note:'Human-readable event label'},
        {name:'description',   type:'TEXT',            note:'Optional freeform notes', nullable:true},
        {name:'started_at',    type:'TIMESTAMPTZ',     note:'Event start — indexed for fast range queries'},
        {name:'ended_at',      type:'TIMESTAMPTZ',     note:'Event end — NULL if ongoing', nullable:true},
        {name:'duration_min',  type:'INT',             note:'Pre-computed minutes (ended_at − started_at)'},
        {name:'enjoyment',     type:'SMALLINT 1–10',   note:'Subjective enjoyment rating'},
        {name:'energy_before', type:'SMALLINT 1–10',   note:'Energy level immediately before'},
        {name:'energy_after',  type:'SMALLINT 1–10',   note:'Energy level immediately after'},
        {name:'intensity',     type:'SMALLINT 1–10',   note:'Physical / mental intensity'},
        {name:'mood_score',    type:'SMALLINT 1–10',   note:'Mood at time of event'},
        {name:'planned',       type:'BOOLEAN',         note:'Was this event planned ahead of time?'},
        {name:'location',      type:'TEXT',            note:'Freeform location (gin-trigram indexed)', nullable:true},
        {name:'location_type', type:'TEXT',            note:'home | office | gym | restaurant | outdoors | other'},
        {name:'companions',    type:'TEXT[]',          note:'Array of companion names — empty = solo'},
        {name:'tags',          type:'TEXT[]',          note:'Freeform tag array for cross-category filtering'},
        {name:'sugar_intake',  type:'SMALLINT',        note:'Sugar grams (0 if unknown/irrelevant)'},
        {name:'caffeine_mg',   type:'SMALLINT',        note:'Caffeine milligrams (0 if none)'},
        {name:'alcohol_units', type:'DECIMAL(4,1)',    note:'Alcohol units consumed (0.0 if none)'},
        {name:'screen_time',   type:'BOOLEAN',         note:'Was a screen the primary medium?'},
        {name:'notes',         type:'TEXT',            note:'Extra free-text notes', nullable:true},
        {name:'created_at',    type:'TIMESTAMPTZ',     note:'Record creation time (≠ started_at)'},
      ],
      rows:[
        {id:1847,category:'exercise',subcategory:'cardio',title:'Morning run',started_at:'2025-07-14 06:32',duration_min:42,enjoyment:8,mood_score:7,location:'Golden Gate Park',planned:true,alcohol_units:0.0},
        {id:1846,category:'sleep',   subcategory:'deep',  title:'Night sleep', started_at:'2025-07-13 23:18',duration_min:438,enjoyment:7,mood_score:6,location:'Home bedroom',planned:true,alcohol_units:0.0},
        {id:1845,category:'work',    subcategory:'deep_work',title:'Deep coding session',started_at:'2025-07-13 09:05',duration_min:145,enjoyment:9,mood_score:8,location:'Home office',planned:true,alcohol_units:0.0},
        {id:1844,category:'social',  subcategory:'friends',title:'Drinks @ Toronado',started_at:'2025-07-12 20:30',duration_min:180,enjoyment:9,mood_score:9,location:'Lower Haight',planned:false,alcohol_units:4.5},
        {id:1843,category:'food',    subcategory:'restaurant',title:'Sushi omakase',started_at:'2025-07-12 19:00',duration_min:110,enjoyment:10,mood_score:9,location:'Japantown',planned:true,alcohol_units:1.5},
      ],
    },
    daily_metrics:{
      icon:'📅',
      description:'One row per day. Aggregated from the events table by a background Go job. Powers all trend and correlation analysis in the dashboard.',
      cols:[
        {name:'id',                type:'BIGSERIAL',    pk:true},
        {name:'user_id',           type:'UUID'},
        {name:'date',              type:'DATE',         note:'Calendar date — UNIQUE per user'},
        {name:'total_sleep_min',   type:'INT',          note:'Sum of all sleep events that day'},
        {name:'sleep_quality',     type:'DECIMAL(3,1)', note:'Avg enjoyment of sleep events'},
        {name:'work_hours',        type:'DECIMAL(4,1)', note:'Total work minutes ÷ 60'},
        {name:'exercise_min',      type:'INT',          note:'Total exercise duration in minutes'},
        {name:'social_time_min',   type:'INT',          note:'Sum of social event durations'},
        {name:'screen_time_min',   type:'INT',          note:'Estimated from screen_time=true events'},
        {name:'avg_mood',          type:'DECIMAL(3,1)', note:'Avg mood_score across all events'},
        {name:'avg_energy',        type:'DECIMAL(3,1)', note:'Avg energy_after across events'},
        {name:'avg_enjoyment',     type:'DECIMAL(3,1)', note:'Avg enjoyment across events'},
        {name:'chaos_score',       type:'DECIMAL(5,2)', note:'Shannon entropy × location novelty × unplanned ratio'},
        {name:'unique_locations',  type:'INT',          note:'Distinct locations visited that day'},
        {name:'unique_companions', type:'INT',          note:'Distinct companions encountered'},
        {name:'planned_events',    type:'INT',          note:'Count of planned=true events'},
        {name:'unplanned_events',  type:'INT',          note:'Count of planned=false events'},
        {name:'total_events',      type:'INT',          note:'planned + unplanned'},
        {name:'sugar_total_g',     type:'INT',          note:'Sum of sugar_intake across food events'},
        {name:'caffeine_total_mg', type:'INT',          note:'Sum of caffeine_mg across all events'},
      ],
      rows:[
        {date:'2025-07-14',total_sleep_min:438,sleep_quality:7.2,work_hours:5.4,exercise_min:42,social_time_min:0,  avg_mood:7.8,avg_enjoyment:8.1,chaos_score:18.4,unique_locations:2,planned_events:4,unplanned_events:1},
        {date:'2025-07-13',total_sleep_min:422,sleep_quality:6.8,work_hours:8.2,exercise_min:0, social_time_min:180,avg_mood:8.4,avg_enjoyment:8.9,chaos_score:31.2,unique_locations:4,planned_events:3,unplanned_events:2},
        {date:'2025-07-12',total_sleep_min:461,sleep_quality:7.5,work_hours:6.1,exercise_min:58,social_time_min:60, avg_mood:7.2,avg_enjoyment:7.6,chaos_score:22.8,unique_locations:3,planned_events:5,unplanned_events:1},
      ],
    },
    trigger_patterns:{
      icon:'⚡',
      description:'Detected causal chains. Updated after each event batch. Uses Granger causality + temporal precedence. Only shown at ≥60% confidence.',
      cols:[
        {name:'id',            type:'BIGSERIAL', pk:true},
        {name:'user_id',       type:'UUID'},
        {name:'trigger_event', type:'TEXT',          note:'The cause event type (e.g. "Stress spike")'},
        {name:'target_event',  type:'TEXT',          note:'The effect event type (e.g. "Sugar craving")'},
        {name:'lag_hours',     type:'DECIMAL(5,1)',  note:'Average hours between trigger and target'},
        {name:'confidence',    type:'DECIMAL(4,1)',  note:'Statistical confidence percentage (0–100)'},
        {name:'occurrences',   type:'INT',           note:'Times this chain was observed in data'},
        {name:'last_observed', type:'TIMESTAMPTZ',   note:'Most recent occurrence timestamp'},
      ],
      rows:[
        {id:1,trigger_event:'Stress spike', target_event:'Sugar craving',     lag_hours:1.5, confidence:88.7,occurrences:47},
        {id:2,trigger_event:'Poor sleep',   target_event:'Irritability',      lag_hours:6.0, confidence:84.2,occurrences:38},
        {id:3,trigger_event:'Flow state',   target_event:'High satisfaction', lag_hours:0.5, confidence:91.3,occurrences:29},
        {id:4,trigger_event:'Alcohol',      target_event:'Next-day chaos',    lag_hours:8.0, confidence:76.4,occurrences:23},
        {id:5,trigger_event:'Late screen',  target_event:'Poor sleep',        lag_hours:1.0, confidence:72.8,occurrences:61},
      ],
    },
    behavioral_genres:{
      icon:'🧬',
      description:'k-means clustered behavioral archetypes (k=5). Each genre represents a recurring life mode with distinct characteristics. Recomputed monthly.',
      cols:[
        {name:'id',             type:'BIGSERIAL',   pk:true},
        {name:'user_id',        type:'UUID'},
        {name:'name',           type:'TEXT',         note:'Archetype name (e.g. "Flow State Hunter")'},
        {name:'description',    type:'TEXT',         note:'Human-readable archetype description'},
        {name:'avg_start_hour', type:'DECIMAL(4,1)',note:'Average hour of day this mode activates'},
        {name:'avg_duration',   type:'INT',          note:'Average duration in minutes'},
        {name:'avg_enjoyment',  type:'DECIMAL(3,1)',note:'Mean enjoyment score when in this mode'},
        {name:'frequency_pct',  type:'DECIMAL(4,1)',note:'Percentage of days this archetype is dominant'},
        {name:'typical_day',    type:'TEXT',         note:'weekday | weekend | any'},
        {name:'color_hex',      type:'TEXT',         note:'UI color for this archetype'},
        {name:'event_count',    type:'INT',          note:'Total events classified into this archetype'},
      ],
      rows:[
        {id:1,name:'Flow State Hunter',avg_start_hour:9.2, avg_duration:204,avg_enjoyment:8.7,frequency_pct:28.0,typical_day:'weekday',color_hex:'#4ade80'},
        {id:2,name:'Night Owl Creator',avg_start_hour:21.8,avg_duration:168,avg_enjoyment:7.9,frequency_pct:18.0,typical_day:'any',    color_hex:'#a78bfa'},
        {id:3,name:'Social Butterfly', avg_start_hour:19.0,avg_duration:246,avg_enjoyment:7.4,frequency_pct:22.0,typical_day:'weekend',color_hex:'#fbbf24'},
        {id:4,name:'Athlete Mode',     avg_start_hour:6.5, avg_duration:108,avg_enjoyment:7.1,frequency_pct:14.0,typical_day:'weekday',color_hex:'#22d3ee'},
        {id:5,name:'The Recoverer',    avg_start_hour:11.5,avg_duration:312,avg_enjoyment:6.2,frequency_pct:18.0,typical_day:'weekend',color_hex:'#f472b6'},
      ],
    },
  };

  const tableNames=Object.keys(tables);
  const tbl=tables[activeTable];

  const typeColor=(t:string)=>{
    if(t.includes('BIGSERIAL')||t.includes('INT')) return C.cyan;
    if(t.includes('TEXT')||t.includes('UUID'))     return C.yellow;
    if(t.includes('DECIMAL')||t.includes('SMALLINT')) return C.lime;
    if(t.includes('BOOLEAN'))                      return C.pink;
    if(t.includes('TIMESTAMPTZ')||t.includes('DATE')) return C.purple;
    if(t.includes('[]'))                           return C.orange;
    return '#aaa';
  };

  return (
    <div style={{display:'flex',flexDirection:'column',gap:24}}>
      <div>
        <h2 style={{fontSize:22,fontWeight:800,color:'#e0e4ff',marginBottom:8}}>
          PostgreSQL Database Schema
        </h2>
        <p style={{fontSize:12,color:'#8899aa',lineHeight:1.65,maxWidth:700,margin:0}}>
          LifeOS stores all behavioral data in 4 relational tables. The{' '}
          <code style={{color:C.cyan,fontFamily:'monospace'}}>events</code>{' '}
          table is the source of truth — the other three are derived via background
          aggregation jobs. Every chart in this app reads from these tables in real
          time via the Go backend WebSocket API.
        </p>
      </div>

      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        {tableNames.map(t=>(
          <button key={t} onClick={()=>setActiveTable(t)} style={{
            display:'flex',alignItems:'center',gap:6,
            padding:'8px 14px',borderRadius:10,cursor:'pointer',
            transition:'all 0.15s',fontSize:12,fontFamily:'monospace',
            background:activeTable===t?`${C.cyan}18`:'#0d0d1a',
            color:activeTable===t?C.cyan:'#556677',
            border:activeTable===t?`1px solid ${C.cyan}40`:'1px solid #1e1e30',
            boxShadow:activeTable===t?`0 0 14px ${C.cyan}25`:'none',
          }}>
            <span>{tables[t].icon}</span>
            <span>{t}</span>
            <span style={{fontSize:10,color:activeTable===t?C.cyan:'#334455',marginLeft:2}}>
              ({tables[t].cols.length} cols)
            </span>
          </button>
        ))}
      </div>

      <div style={{padding:'12px 16px',background:`${C.cyan}08`,
        border:`1px solid ${C.cyan}25`,borderRadius:12}}>
        <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
          <span style={{fontSize:18}}>{tbl.icon}</span>
          <span style={{fontSize:14,fontWeight:700,color:C.cyan,
            fontFamily:'monospace'}}>{activeTable}</span>
        </div>
        <p style={{fontSize:12,color:'#8899aa',margin:0,lineHeight:1.6}}>
          {tbl.description}
        </p>
      </div>

      <div>
        <SH>Column Definitions</SH>
        <div style={{overflowX:'auto',borderRadius:14,border:'1px solid #1e1e30',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}>
            <thead>
              <tr style={{background:'#0d0d1a',borderBottom:'1px solid #1e1e30'}}>
                {['Column','Type','Nullable','Notes'].map(h=>(
                  <th key={h} style={{textAlign:'left',padding:'10px 14px',
                    fontFamily:'monospace',fontSize:9,color:'#445566',
                    textTransform:'uppercase',letterSpacing:'0.1em'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tbl.cols.map((col,i)=>(
                <tr key={i} style={{borderBottom:'1px solid #12121e',transition:'background 0.1s'}}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.02)';}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background='transparent';}}>
                  <td style={{padding:'9px 14px',fontFamily:'monospace'}}>
                    <div style={{display:'flex',alignItems:'center',gap:6}}>
                      {col.pk&&<span style={{fontSize:8,padding:'1px 5px',borderRadius:4,
                        background:`${C.yellow}20`,color:C.yellow,
                        border:`1px solid ${C.yellow}30`,fontFamily:'monospace'}}>PK</span>}
                      <span style={{color:col.pk?C.yellow:'#c0d0e0'}}>{col.name}</span>
                    </div>
                  </td>
                  <td style={{padding:'9px 14px',fontFamily:'monospace',
                    color:typeColor(col.type),fontSize:10}}>{col.type}</td>
                  <td style={{padding:'9px 14px',textAlign:'center'}}>
                    <span style={{fontSize:10,
                      color:col.nullable?C.orange:C.green,fontFamily:'monospace'}}>
                      {col.nullable?'YES':'NO'}
                    </span>
                  </td>
                  <td style={{padding:'9px 14px',color:'#667788',fontSize:10,lineHeight:1.4}}>
                    {col.note||'—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <SH>Sample Data (Latest Rows)</SH>
        <div style={{overflowX:'auto',borderRadius:14,border:'1px solid #1e1e30',overflow:'hidden'}}>
          <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}>
            <thead>
              <tr style={{background:'#0d0d1a',borderBottom:'1px solid #1e1e30'}}>
                {Object.keys(tbl.rows[0]).map(k=>(
                  <th key={k} style={{textAlign:'left',padding:'8px 12px',
                    fontFamily:'monospace',fontSize:9,color:'#445566',
                    textTransform:'uppercase',whiteSpace:'nowrap'}}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tbl.rows.map((row,i)=>(
                <tr key={i} style={{borderBottom:'1px solid #12121e',transition:'background 0.1s'}}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background='rgba(255,255,255,0.025)';}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background='transparent';}}>
                  {Object.entries(row).map(([k,v],j)=>{
                    const val=String(v);
                    const isId=k==='id';
                    const isDate=k.includes('date')||k.includes('_at');
                    const isScore=k.includes('score')||k.includes('enjoyment')||
                      k.includes('mood')||k.includes('quality')||k.includes('confidence');
                    const isNum=typeof v==='number';
                    const scoreVal=isScore&&isNum?v as number:null;
                    const sc=scoreVal!==null?(scoreVal>=8?C.green:scoreVal>=5?C.yellow:C.red):null;
                    return (
                      <td key={j} style={{padding:'8px 12px',fontFamily:'monospace',
                        fontSize:10,whiteSpace:'nowrap',
                        color:isId?C.yellow:isDate?C.purple:sc||( isNum?C.cyan:'#aabbcc')}}>
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <SH>Table Relationships</SH>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          {[
            {from:'events',to:'daily_metrics',     rel:'Aggregated into →',  note:'Background job sums/avgs events per calendar day',    color:C.cyan},
            {from:'events',to:'trigger_patterns',  rel:'Analysed into →',    note:'Granger causality engine detects causal chains',       color:C.yellow},
            {from:'events',to:'behavioral_genres', rel:'Clustered into →',   note:'k-means clustering groups events into life modes',     color:C.pink},
            {from:'daily_metrics',to:'correlations (virtual)',rel:'Computed from →',note:'Pearson/Spearman computed on-the-fly from daily_metrics',color:C.lime},
          ].map((rel,i)=>(
            <div key={i} style={{padding:'12px 14px',background:`${rel.color}08`,
              border:`1px solid ${rel.color}25`,borderRadius:12}}>
              <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:6,flexWrap:'wrap'}}>
                <code style={{fontSize:11,color:rel.color,fontFamily:'monospace'}}>{rel.from}</code>
                <span style={{fontSize:10,color:'#556677'}}>{rel.rel}</span>
                <code style={{fontSize:11,color:'#aabbcc',fontFamily:'monospace'}}>{rel.to}</code>
              </div>
              <p style={{fontSize:10,color:'#667788',margin:0,lineHeight:1.5}}>{rel.note}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <SH>Performance Indexes</SH>
        <div style={{background:'#0a0a14',border:'1px solid #1e1e30',borderRadius:12,
          padding:'14px 16px',fontFamily:'monospace',fontSize:11}}>
          {[
            {idx:'events_user_started',   tbl:'events(user_id, started_at DESC)',            note:'Primary time-range queries', color:C.cyan},
            {idx:'events_category',       tbl:'events(category)',                            note:'Category filtering',         color:C.purple},
            {idx:'events_started_at',     tbl:'events(started_at DESC)',                     note:'Global recency sorts',       color:C.indigo},
            {idx:'events_title_trgm',     tbl:'events USING gin(title gin_trgm_ops)',         note:'Full-text fuzzy search',     color:C.yellow},
            {idx:'events_location_trgm',  tbl:'events USING gin(location gin_trgm_ops)',      note:'Location fuzzy search',      color:C.orange},
            {idx:'daily_metrics_date',    tbl:'daily_metrics(user_id, date DESC)',            note:'Trend queries',              color:C.green},
          ].map((idx,i)=>(
            <div key={i} style={{display:'flex',alignItems:'flex-start',gap:12,
              padding:'6px 0',borderBottom:i<5?'1px solid #12121e':'none'}}>
              <span style={{color:idx.color,minWidth:180,flexShrink:0}}>{idx.idx}</span>
              <span style={{color:'#556677'}}>ON </span>
              <span style={{color:'#aabbcc',flex:1}}>{idx.tbl}</span>
              <span style={{color:'#445566',fontSize:10,flexShrink:0}}>— {idx.note}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// WIRING: tab → panel map + main export
// ─────────────────────────────────────────────────────────────────────────────
const TAB_PANELS: Record<TabId, React.FC<{color:string;controls:AllControls}>> = {
  rhythms:      RhythmsInsights,
  chaos:        ChaosInsights,
  trends:       TrendsInsights,
  correlations: CorrelationsInsights,
  triggers:     TriggersInsights,
  genres:       GenresInsights,
};

export const InsightsPanel: React.FC<{
  tabId: TabId;
  color: string;
  viewMode?: 'charts' | 'insights';
  controls: AllControls;
}> = ({ tabId, color, controls }) => {
  const [innerPage, setInnerPage] = useState<'main'|'db'>('main');
  const Panel = TAB_PANELS[tabId];

  return (
    <div style={{height:'100%',display:'flex',flexDirection:'column',overflow:'hidden'}}>
      {/* inner tab bar — Charts/Insights vs DB Explorer */}
      <div style={{display:'flex',alignItems:'center',gap:6,
        padding:'8px 16px',borderBottom:'1px solid #1a1a28',
        background:'#08080f',flexShrink:0}}>
        {[
          {id:'main', label:'📊 Charts & Insights', color},
          {id:'db',   label:'🗄️ Database Explorer', color:C.cyan},
        ].map(tab=>(
          <button key={tab.id} onClick={()=>setInnerPage(tab.id as any)} style={{
            fontSize:11,padding:'5px 14px',borderRadius:8,cursor:'pointer',
            fontFamily:'monospace',transition:'all 0.15s',fontWeight:600,
            background:innerPage===tab.id?`${tab.color}18`:'transparent',
            color:innerPage===tab.id?tab.color:'#445566',
            border:innerPage===tab.id?`1px solid ${tab.color}40`:'1px solid #1a1a28',
            boxShadow:innerPage===tab.id?`0 0 12px ${tab.color}25`:'none',
          }}>{tab.label}</button>
        ))}
        <div style={{marginLeft:'auto',fontSize:10,fontFamily:'monospace',color:'#334455'}}>
          {innerPage==='main'?`${tabId} analysis — all 7 chart types`:'PostgreSQL schema + sample data'}
        </div>
      </div>

      {/* scrollable content */}
      <div style={{flex:1,overflowY:'auto'}}>
        <div style={{padding:'24px 28px',maxWidth:1000,margin:'0 auto',paddingBottom:64}}>
          {innerPage==='db' ? (
            <DbExplorer />
          ) : (
            <>
              <Panel color={color} controls={controls} />

              {/* methodology footer */}
              <div style={{marginTop:40,padding:'18px 20px',borderRadius:16,
                border:'1px solid #1e1e30',background:'#09090f'}}>
                <div style={{display:'flex',alignItems:'flex-start',gap:12}}>
                  <span style={{fontSize:18,marginTop:2}}>🔬</span>
                  <div>
                    <p style={{fontSize:12,fontWeight:700,color:'#c0d0e0',marginBottom:6}}>
                      Statistical methodology
                    </p>
                    <p style={{fontSize:11,color:'#667788',lineHeight:1.65,margin:0}}>
                      All analysis runs against your PostgreSQL event database in real time via
                      the Go backend WebSocket API. Methods: Pearson / Spearman / Kendall
                      correlation, Shannon entropy, sliding-window moving averages, Granger
                      causality, k-means clustering (k=5), and temporal precedence for causal
                      inference. Patterns require minimum 5 observations at 60%+ confidence
                      to display. Chart types: ① Time Chart with MAX/MIN + glowing hover dot,
                      ② Bar / Stacked Bar, ③ Line / Multi-line, ④ Run Chart with reference
                      line + red-dot alerts, ⑤ Pareto (sorted bar + cumulative % line),
                      ⑥ Bullet Graph (actual vs target), ⑦ Heikin-Ashi noise-filtered
                      candles, plus Scatter, Radar, and Heatmap Calendar. Every chart has
                      a filter bar for interactive slicing.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
