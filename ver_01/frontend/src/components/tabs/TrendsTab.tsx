import React, { useMemo, useState } from 'react'
import { ComposedChart, Area, Line, LineChart, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, ResponsiveContainer } from 'recharts'
import { ChartTip, StatCard, ChartSection, Legend, ProbBar, Timeline, BulletRow } from '../ui/SharedComponents'
import { trendsData } from '../../data/generators'

const COLOR = '#6af79a'

type MetricFilter = 'all' | 'enjoyment' | 'sleep' | 'exercise' | 'screen'

// How many days each period shows
const PERIOD_DAYS: Record<MetricFilter, number> = { all: 365, enjoyment: 365, sleep: 365, exercise: 365, screen: 365 }

export const TrendsTab: React.FC = () => {
  const [mf, setMf] = useState<MetricFilter>('all')

  const { enjoyment, multiMetric, metrics } = useMemo(trendsData, [])

  // Filter enjoyment data to last N days based on metric selection
  const SHOW_DAYS: Record<MetricFilter, number> = { all: 90, enjoyment: 365, sleep: 365, exercise: 365, screen: 90 }
  const nDays = SHOW_DAYS[mf]
  const slicedEnjoyment = enjoyment.slice(-nDays)

  const rawMin = Math.min(...slicedEnjoyment.map(d => d.value))
  const rawMax = Math.max(...slicedEnjoyment.map(d => d.value))
  const minDay = slicedEnjoyment.findIndex(d => d.value === rawMin) + 1
  const maxDay = slicedEnjoyment.findIndex(d => d.value === rawMax) + 1

  const showEnjoyment = mf === 'all' || mf === 'enjoyment'
  const showSleep     = mf === 'all' || mf === 'sleep'
  const showExercise  = mf === 'all' || mf === 'exercise'
  const showScreen    = mf === 'all' || mf === 'screen'

  const bullets = [
    { label:'Enjoyment',   actual:7.4, target:8.0, max:10, color:'#6af79a' },
    { label:'Sleep (h)',   actual:6.8, target:7.5, max:10, color:'#f76a6a' },
    { label:'Exercise/wk', actual:4.2, target:5.0, max:7,  color:'#6af7e8' },
    { label:'Screen time', actual:3.8, target:4.5, max:8,  color:'#7c6af7' },
    { label:'Mood score',  actual:7.4, target:8.0, max:10, color:'#6af79a' },
    { label:'Creative',    actual:6.8, target:7.0, max:10, color:'#d06af7' },
  ]

  const filteredBullets = bullets.filter(b => {
    if (mf === 'all')       return true
    if (mf === 'enjoyment') return b.label === 'Enjoyment' || b.label === 'Mood score' || b.label === 'Creative'
    if (mf === 'sleep')     return b.label === 'Sleep (h)'
    if (mf === 'exercise')  return b.label === 'Exercise/wk'
    if (mf === 'screen')    return b.label === 'Screen time'
    return true
  })

  const filteredMetrics = metrics.filter(m => {
    if (mf === 'all')       return true
    if (mf === 'enjoyment') return ['Enjoyment','Mood score','Creative output'].includes(m.label)
    if (mf === 'sleep')     return m.label === 'Sleep quality'
    if (mf === 'exercise')  return m.label === 'Exercise freq'
    if (mf === 'screen')    return m.label === 'Screen time'
    return true
  })

  const OPTIONS: { key: MetricFilter; label: string }[] = [
    { key:'all',       label:'All' },
    { key:'enjoyment', label:'Enjoyment' },
    { key:'sleep',     label:'Sleep' },
    { key:'exercise',  label:'Exercise' },
    { key:'screen',    label:'Screen time' },
  ]

  const btnStyle = (active: boolean): React.CSSProperties => ({
    fontSize:11, padding:'4px 14px', borderRadius:20, fontFamily:'monospace',
    border:`1px solid ${active ? COLOR+'80' : '#2a2a3e'}`,
    background: active ? COLOR+'18' : 'transparent',
    color: active ? COLOR : '#666', cursor:'pointer', transition:'all 0.15s',
  })

  return (
    <div style={{ display:'flex', flexDirection:'column' }}>
      {/* ── Filter bar ── */}
      <div style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 24px', borderBottom:'1px solid #1e1e2e', background:'#0d0d14', flexWrap:'wrap', flexShrink:0 }}>
        <span style={{ fontSize:9, fontFamily:'monospace', color:'#55557a', textTransform:'uppercase', letterSpacing:'0.1em' }}>Metric:</span>
        {OPTIONS.map(({ key, label }) => (
          <button key={key} onClick={() => setMf(key)} style={btnStyle(mf === key)}>{label}</button>
        ))}
        <span style={{ fontSize:10, fontFamily:'monospace', color:'#55557a', marginLeft:8 }}>
          {mf !== 'all' ? `↑ showing ${nDays} days · ${filteredMetrics.length} metric${filteredMetrics.length!==1?'s':''}` : `all metrics · ${nDays} days`}
        </span>
      </div>

      <div style={{ padding:24 }}>
        <div style={{ marginBottom:24 }}>
          <h2 style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>
            Positive trajectory across <span style={{ color:COLOR }}>8 key metrics</span>
            {mf !== 'all' && <span style={{ fontSize:14, color:COLOR, marginLeft:12 }}>— filtering: {mf}</span>}
          </h2>
          <p style={{ fontSize:13, color:'#9090b0', lineHeight:1.6, maxWidth:700 }}>Enjoyment up +12% over 90 days. Work hours declining while creative output rises. Sleep is the only red flag: −2.3 min/day trend.</p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(155px,1fr))', gap:12, marginBottom:20 }}>
          <StatCard label="Enjoyment Slope"     value="+0.08/d"  sub="90-day improvement"          color={COLOR}    delta="+12%" icon="📈" />
          <StatCard label="Sleep Trend"          value="−2.3 m/d" sub="watch this carefully"        color="#f76a6a"  delta="⚠"   icon="😴" />
          <StatCard label="Exercise Freq"        value="4.2/wk"   sub="was 2.8 six months ago"     color="#6af7e8"  delta="+50%" icon="💪" />
          <StatCard label="Creative Output"      value="+28%"     sub="vs 6-month baseline"         color="#d06af7"  delta="↑"   icon="🎨" />
          <StatCard label="Screen Time"          value="−8 m/d"   sub="−18% vs baseline"           color="#6af7e8"  icon="📱" />
          <StatCard label="Mood Score"           value="+9%"      sub="+0.06/day slope"            color={COLOR}    icon="😊" />
          <StatCard label="Days to Threshold"    value="34"       sub="sleep drops below 7h"       color="#f76a6a"  icon="⏳" />
          <StatCard label="Work Hours"           value="−0.2 h/d" sub="rebalancing ✓"              color="#7c6af7"  icon="💼" />
        </div>

        {/* Main enjoyment line chart — SLICED BY FILTER */}
        {showEnjoyment && (
          <ChartSection
            title={`Enjoyment Trend — Last ${nDays} Days`}
            subtitle={`Raw + 7-day avg · MIN Day ${minDay} (${rawMin.toFixed(2)}) · MAX Day ${maxDay} (${rawMax.toFixed(2)}) · hover to see exact value`}>
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={slicedEnjoyment} margin={{ top:10, right:60, left:-20, bottom:0 }}>
                <defs>
                  <linearGradient id="enG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={COLOR} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={COLOR} stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
                <XAxis dataKey="date" tick={{ fill:'#55557a', fontSize:9 }}
                  interval={Math.max(0, Math.floor(slicedEnjoyment.length / 10) - 1)}
                  axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} domain={[3,10]} />
                <Tooltip content={<ChartTip color={COLOR} />} cursor={{ stroke:`${COLOR}40`, strokeWidth:1 }} />
                <ReferenceLine y={rawMin} stroke="#f76a6a50" strokeDasharray="3 3" label={{ value:`MIN ${rawMin.toFixed(1)}`, position:'right', fill:'#f76a6a', fontSize:9 }} />
                <ReferenceLine y={rawMax} stroke="#6af79a50" strokeDasharray="3 3" label={{ value:`MAX ${rawMax.toFixed(1)}`, position:'right', fill:'#6af79a', fontSize:9 }} />
                <Area type="monotone" dataKey="value"    fill="url(#enG)" stroke={`${COLOR}40`} strokeWidth={1} dot={false} name="Raw daily" />
                <Line type="monotone" dataKey="smoothed" stroke={COLOR} strokeWidth={2.5} dot={false} name="7-day avg"
                  activeDot={{ r:6, fill:COLOR, stroke:'#06060a', strokeWidth:2 }} />
              </ComposedChart>
            </ResponsiveContainer>
            <Legend items={[{ color:`${COLOR}50`, label:'Raw daily' },{ color:COLOR, label:'7-day average' }]} />
          </ChartSection>
        )}

        {/* Bullet graph — FILTERED */}
        <ChartSection title="Actual vs Target — Bullet Graph" subtitle="GREEN zone = target range · WHITE marker = exact target · filled bar = actual">
          {filteredBullets.map((b, i) => <BulletRow key={i} {...b} />)}
          {filteredBullets.length === 0 && <p style={{ color:'#55557a', fontSize:12 }}>No bullets match this filter.</p>}
        </ChartSection>

        {/* Multi-metric line — TOGGLED BY FILTER */}
        <ChartSection title="12-Month Multi-Metric" subtitle="Active lines controlled by the filter above">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={multiMetric} margin={{ top:5, right:10, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="label" tick={{ fill:'#55557a', fontSize:9 }} interval={1} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              {showEnjoyment && <Line type="monotone" dataKey="enjoyment" stroke={COLOR}   strokeWidth={2}   dot={{ r:2 }} name="Enjoyment"   activeDot={{ r:5 }} />}
              {showExercise  && <Line type="monotone" dataKey="exercise"  stroke="#6af7e8" strokeWidth={2}   dot={{ r:2 }} name="Exercise/wk" />}
              {showSleep     && <Line type="monotone" dataKey="sleep"     stroke="#f76a6a" strokeWidth={2}   dot={{ r:2 }} name="Sleep"        strokeDasharray="5 4" />}
              {showScreen    && <Line type="monotone" dataKey="mood"      stroke="#7c6af7" strokeWidth={1.5} dot={{ r:2 }} name="Mood" />}
            </LineChart>
          </ResponsiveContainer>
          <Legend items={[
            ...(showEnjoyment ? [{ color:COLOR,    label:'Enjoyment'   }] : []),
            ...(showExercise  ? [{ color:'#6af7e8', label:'Exercise/wk' }] : []),
            ...(showSleep     ? [{ color:'#f76a6a', label:'Sleep quality', dash:true as const }] : []),
            ...(showScreen    ? [{ color:'#7c6af7', label:'Mood'          }] : []),
          ]} />
        </ChartSection>

        {/* Metrics table — FILTERED */}
        <ChartSection title="90-Day Metric Summary">
          <div style={{ overflowX:'auto', borderRadius:12, border:'1px solid #1e1e2e' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
              <thead>
                <tr style={{ background:'rgba(255,255,255,0.02)', borderBottom:'1px solid #1e1e2e' }}>
                  {['Metric','Dir','Slope','90d Change','Status'].map(h => (
                    <th key={h} style={{ textAlign:'left', padding:'8px 12px', fontFamily:'monospace', fontSize:9, textTransform:'uppercase', letterSpacing:'0.1em', color:'#55557a' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredMetrics.map((m, i) => (
                  <tr key={i} style={{ borderBottom:'1px solid rgba(30,30,46,0.6)' }}>
                    <td style={{ padding:'8px 12px', color:'#9090b0' }}>{m.label}</td>
                    <td style={{ padding:'8px 12px', fontSize:16, fontWeight:700, color:m.color }}>{m.dir}</td>
                    <td style={{ padding:'8px 12px', fontFamily:'monospace', color:'#55557a' }}>{m.slope}</td>
                    <td style={{ padding:'8px 12px', fontFamily:'monospace', fontWeight:700, color:m.color }}>{m.change}</td>
                    <td style={{ padding:'8px 12px', color:m.label === 'Sleep quality' ? '#f76a6a' : '#55557a' }}>
                      {m.label === 'Sleep quality' ? '⚠ Watch' : m.dir === '↑' ? 'On track' : 'Declining ✓'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartSection>

        {/* Sleep warning — only when relevant */}
        {(mf === 'all' || mf === 'sleep') && (
          <ChartSection title="⚠ Sleep Declining — Action Required" color="#f76a6a">
            <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
              <span style={{ fontSize:24 }}>😴</span>
              <div>
                <p style={{ fontSize:13, color:'#e8e8f0', marginBottom:10, lineHeight:1.6 }}>
                  At −2.3 min/day, you'll drop below 7h in <strong style={{ color:'#f76a6a' }}>34 days</strong>. Sleep quality correlates with mood at r = 0.73 — protecting sleep protects everything else.
                </p>
                <ProbBar label="Days with 7+ hours (this month)"   pct={54} color="#f76a6a" note="down from 78%" />
                <ProbBar label="Days with 7+ hours (3 months ago)" pct={78} color="#6af79a" />
                <div style={{ marginTop:10, fontSize:11, fontFamily:'monospace', padding:'8px 12px', borderRadius:8, background:'rgba(247,106,106,0.08)', border:'1px solid rgba(247,106,106,0.2)', color:'#f76a6a' }}>
                  RECOMMENDATION → Set a hard sleep-onset alarm at 22:30 for 14 days. Predicted +0.4 mood score.
                </div>
              </div>
            </div>
          </ChartSection>
        )}

        <ChartSection title="Key Milestones">
          <Timeline color={COLOR} events={[
            { time:'90 days ago', label:'Baseline state',              detail:'Enjoyment: 5.8, Exercise: 2.8×/wk, Screen: 280 min/d.' },
            { time:'75 days ago', label:'Exercise frequency jump',     detail:'First week of 4+ sessions. Enjoyment jumped +0.3.', score:7.1 },
            { time:'44 days ago', label:'Screen time begins declining', detail:'Sleep quality improved +12% in same window.' },
            { time:'28 days ago', label:'Creative output surge',       detail:'Best 4-week creative streak in history.', score:9.1 },
            { time:'Today',       label:'Current trajectory',          detail:'Sleep only lagging metric. All others at or above best-ever.', score:7.8 },
          ]} />
        </ChartSection>
      </div>
    </div>
  )
}
