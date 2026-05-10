import React, { useMemo, useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, ComposedChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, ResponsiveContainer,
} from 'recharts'
import { ChartTip, StatCard, ChartSection, Legend, ProbBar, Timeline, HeatCalendar, MiniTabs } from '../ui/SharedComponents'
import { rhythmsData } from '../../data/generators'

const COLOR = '#7c6af7'
const PERIOD_DAYS:  Record<string, number> = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 }
const PERIOD_WEEKS: Record<string, number> = { '7d': 1, '30d': 4,  '90d': 13, '1y': 52  }

export const RhythmsTab: React.FC = () => {
  const [period, setPeriod] = useState<'7d'|'30d'|'90d'|'1y'>('90d')
  const [metric, setMetric] = useState<'weekday'|'weekend'>('weekday')

  const { hourly, weekly, cycleData, heatCal } = useMemo(rhythmsData, [])

  const nDays    = PERIOD_DAYS[period]
  const nWeeks   = PERIOD_WEEKS[period]
  const slicedCycle = cycleData.slice(-nDays)
  const slicedHeat  = heatCal.slice(-(nWeeks * 7))

  const rawMin = Math.min(...slicedCycle.map(d => d.value))
  const rawMax = Math.max(...slicedCycle.map(d => d.value))

  const btnStyle = (active: boolean) => ({
    fontSize: 11, padding: '4px 14px', borderRadius: 20, fontFamily: 'monospace',
    border: `1px solid ${active ? COLOR + '80' : '#2a2a3e'}`,
    background: active ? COLOR + '18' : 'transparent',
    color: active ? COLOR : '#666', cursor: 'pointer', transition: 'all 0.15s',
  } as React.CSSProperties)

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* ── Filter bar ── */}
      <div style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 24px', borderBottom:'1px solid #1e1e2e', background:'#0d0d14', flexWrap:'wrap', flexShrink:0 }}>
        <span style={{ fontSize:9, fontFamily:'monospace', color:'#55557a', textTransform:'uppercase', letterSpacing:'0.1em' }}>Period:</span>
        {(['7d','30d','90d','1y'] as const).map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={btnStyle(period === p)}>{p}</button>
        ))}
      </div>

      <div style={{ padding:24 }}>
        <div style={{ marginBottom:24 }}>
          <h2 style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>
            Biological clock — <span style={{ color:COLOR }}>23.7 h cycle</span>
            <span style={{ fontSize:12, fontWeight:400, color:'#55557a', marginLeft:12 }}>showing last {nDays} day{nDays > 1 ? 's' : ''}</span>
          </h2>
          <p style={{ fontSize:13, color:'#9090b0', lineHeight:1.6, maxWidth:700 }}>You drift 18 min earlier per day vs 24h norm. Two distinct focus peaks detected, plus a strong night-owl creative window after 9 PM. Pattern stability top 15%.</p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(155px,1fr))', gap:12, marginBottom:20 }}>
          <StatCard label="Dominant Cycle"    value="23.7 h"   sub="18 min shorter than norm"   color={COLOR}    delta="−18 min" icon="🕐" />
          <StatCard label="Morning Peak"      value="9–11 AM"  sub="87% weekday consistency"    color="#6af7e8"  icon="☀️" />
          <StatCard label="Evening Spike"     value="8–10 PM"  sub="+34% creative output"       color="#d06af7"  icon="🌙" />
          <StatCard label="Pattern Stability" value="84.3%"    sub="top 15% of all users"       color="#6af79a"  delta="▲" icon="📊" />
          <StatCard label="Sleep Onset"       value="23:28"    sub="±42 min variance"           color="#f7c46a"  icon="💤" />
          <StatCard label="Afternoon Trough"  value="2:00 PM"  sub="−22% energy, 78% of days"  color="#f76a6a"  icon="⚡" />
        </div>

        {/* Hourly run chart */}
        <ChartSection
          title="Hourly Rhythm — Run Chart with Peak Threshold"
          subtitle="Line above dashed = peak zone. Below = trough. GREEN zone = act to capitalise, RED zone = protect."
          actions={<MiniTabs options={['weekday','weekend']} active={metric} onChange={v => setMetric(v as any)} color={COLOR} />}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={hourly} margin={{ top:5, right:10, left:-20, bottom:0 }}>
              <defs>
                <linearGradient id="rhG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={COLOR} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLOR} stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill:'#55557a', fontSize:10 }} tickFormatter={h => h%6===0 ? `${h}:00` : ''} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} domain={[0,1.1]} />
              <Tooltip content={<ChartTip color={COLOR} />} />
              <ReferenceLine y={0.75} stroke={`${COLOR}60`} strokeDasharray="5 4" label={{ value:'peak 0.75', position:'insideTopRight', fill:'#55557a', fontSize:9 }} />
              <ReferenceLine y={0.35} stroke="#f76a6a40"    strokeDasharray="3 3" label={{ value:'trough',   position:'insideTopRight', fill:'#55557a', fontSize:9 }} />
              <Area type="monotone" dataKey={metric} stroke={COLOR} strokeWidth={2.5} fill="url(#rhG)" dot={false}
                activeDot={{ r:5, fill:COLOR, stroke:'#06060a', strokeWidth:2 }} />
            </AreaChart>
          </ResponsiveContainer>
          <Legend items={[{ color:COLOR, label:'Activity (0–1)' },{ color:`${COLOR}60`, label:'Peak threshold (0.75)', dash:true }]} />
        </ChartSection>

        {/* Weekly stacked bar */}
        <ChartSection title="Weekly Behavioral Profile" subtitle="Stacked bar — tallest = most structured day">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weekly} margin={{ top:5, right:10, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="day" tick={{ fill:'#55557a', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#55557a', fontSize:10  }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="focus"    stackId="a" fill="#7c6af7" name="Focus" />
              <Bar dataKey="creative" stackId="a" fill="#d06af7" name="Creative" />
              <Bar dataKey="social"   stackId="a" fill="#f7c46a" name="Social" />
              <Bar dataKey="exercise" stackId="a" fill="#6af7e8" name="Exercise" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
          <Legend items={[{ color:'#7c6af7', label:'Focus' },{ color:'#d06af7', label:'Creative' },{ color:'#f7c46a', label:'Social' },{ color:'#6af7e8', label:'Exercise' }]} />
        </ChartSection>

        {/* Cycle signal — CHANGES WITH PERIOD */}
        <ChartSection
          title={`23.7h Biological Cycle — Last ${nDays} Day${nDays>1?'s':''}`}
          subtitle={`${slicedCycle.length} data points · MIN: ${rawMin.toFixed(2)} · MAX: ${rawMax.toFixed(2)} · hover for exact value`}>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={slicedCycle} margin={{ top:10, right:60, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="day" tick={{ fill:'#55557a', fontSize:9 }}
                tickFormatter={d => `D${d}`}
                interval={Math.max(0, Math.floor(slicedCycle.length / 8) - 1)}
                axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip color={COLOR} />} />
              <ReferenceLine y={rawMin} stroke="#f76a6a50" strokeDasharray="3 3" label={{ value:`MIN ${rawMin.toFixed(1)}`, position:'right', fill:'#f76a6a', fontSize:9 }} />
              <ReferenceLine y={rawMax} stroke="#6af79a50" strokeDasharray="3 3" label={{ value:`MAX ${rawMax.toFixed(1)}`, position:'right', fill:'#6af79a', fontSize:9 }} />
              <Area type="monotone" dataKey="value"    fill={`${COLOR}10`} stroke={`${COLOR}40`} strokeWidth={1} dot={false} name="Raw signal" />
              <Line type="monotone" dataKey="smoothed" stroke={COLOR} strokeWidth={2.5} dot={false} name="Smoothed"
                activeDot={{ r:5, fill:COLOR, stroke:'#06060a', strokeWidth:2 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartSection>

        {/* Heatmap — CHANGES WITH PERIOD */}
        <ChartSection
          title={`Activity Heatmap — Last ${nWeeks} Week${nWeeks>1?'s':''}`}
          subtitle="Hover each cell to see exact daily intensity">
          <HeatCalendar data={slicedHeat} color={COLOR} weeks={nWeeks} />
        </ChartSection>

        {/* Timeline */}
        <ChartSection title="Typical High-Performance Day">
          <Timeline color={COLOR} events={[
            { time:'06:30', label:'Morning exercise window',    detail:'Occurs 71% of weekdays. Strongest single predictor of day quality.', score:8.4 },
            { time:'09:00', label:'First cognitive peak',       detail:'Focus 34% above daily average. Best time for deep work.',            score:9.1 },
            { time:'14:00', label:'Afternoon trough',           detail:'Energy 22% below mean. Best for admin, emails, light tasks.',         score:6.2 },
            { time:'20:00', label:'Night owl creative window',  detail:'Distinct second peak. Lasts 2.1h on average.',                       score:8.7 },
          ]} />
        </ChartSection>

        <ChartSection title="Best Conditions for Peak Performance">
          <ProbBar label="Start time 9–10 AM"              pct={91} color={COLOR}   note="window effect" />
          <ProbBar label="7+ hours sleep the night before" pct={82} color={COLOR}   note="strongest predictor" />
          <ProbBar label="Exercise before 8 AM"            pct={74} color="#6af7e8" />
          <ProbBar label="No alcohol in prior 48h"         pct={68} color="#6af79a" />
          <ProbBar label="Single-location day"             pct={58} color="#d06af7" />
        </ChartSection>
      </div>
    </div>
  )
}
