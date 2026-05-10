import React, { useMemo, useState } from 'react'
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, ResponsiveContainer, Cell } from 'recharts'
import { ChartTip, StatCard, ChartSection, ProbBar, Timeline, HeatCalendar, ParetoBar } from '../ui/SharedComponents'
import { chaosData } from '../../data/generators'

const COLOR = '#f76a6a'

export const ChaosTab: React.FC = () => {
  const { daily, drivers, byHour, heatCal } = useMemo(chaosData, [])
  const [threshold, setThreshold] = useState(60)
  const [dow, setDow] = useState('all')

  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
  const byDow = dayNames.map((d, i) => {
    const vals = daily.filter(p => p.dow === i).map(p => p.score)
    return { day: d, avg: vals.length ? +(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1) : 0 }
  })

  const filtered = dow === 'weekday' ? daily.filter(d => d.dow >= 1 && d.dow <= 5)
                 : dow === 'weekend' ? daily.filter(d => d.dow === 0 || d.dow === 6)
                 : daily

  return (
    <div className="space-y-0">
      <div className="flex items-center gap-3 px-6 py-2.5 flex-wrap" style={{ borderBottom: "1px solid #1e1e2e", background: "#0d0d14", flexShrink: 0 }}>
        <span className="text-[9px] font-mono uppercase tracking-widest text-text-faint">Alert above:</span>
        <input type="range" min={20} max={80} value={threshold} onChange={e=>setThreshold(+e.target.value)}
          className="w-28" style={{ accentColor: COLOR }} />
        <span className="font-mono text-xs font-bold" style={{ color: COLOR }}>{threshold}</span>
        <span className="text-[9px] font-mono uppercase tracking-widest text-text-faint ml-4">Day:</span>
        {['all','weekday','weekend'].map(d => (
          <button key={d} onClick={() => setDow(d)}
            className="text-[10px] px-3 py-1 rounded-full border font-mono transition-all capitalize"
            style={dow === d ? { color: COLOR, borderColor: `${COLOR}50`, background: `${COLOR}12` } : { color: '#666', borderColor: '#1e1e2e', background: 'none' }}>
            {d}
          </button>
        ))}
      </div>

      <div className="p-6 space-y-5">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight mb-2">Chaos baseline <span style={{ color: '#f7c46a' }}>24.7</span> — fully predictable</h2>
          <p className="text-sm text-text-dim leading-relaxed max-w-2xl">Fridays run 67% higher than baseline. Wednesdays are calmest (−40%). Alcohol is the single strongest predictor at r = 0.71. Your chaos is structured — and that means it's manageable.</p>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <StatCard label="Baseline Chaos"  value="24.7"     sub="healthy / moderate"       color="#f7c46a" icon="⚖️" />
          <StatCard label="Peak Day"        value="Friday"   sub="avg 41.2 — +67% above"   color={COLOR}   delta="+67%" icon="🎲" />
          <StatCard label="Calmest Day"     value="Wednesday" sub="avg 14.8 chaos score"    color="#6af79a" delta="−40%" icon="🧘" />
          <StatCard label="Anomaly Days"    value="8"        sub="last 90 days"             color="#f7c46a" icon="⚡" />
          <StatCard label="Top Driver"      value="Alcohol"  sub="r = 0.71 with chaos"     color={COLOR}   icon="🍺" />
          <StatCard label="Location Effect" value="3+ places" sub="→ chaos spike 82% of time" color="#6af7e8" icon="📍" />
          <StatCard label="Sleep Effect"    value="r = 0.53" sub="deprivation → chaos"     color={COLOR}   icon="😴" />
          <StatCard label="Max Recorded"    value="91.4"     sub="your all-time high"       color={COLOR}   icon="🔥" />
        </div>

        {/* 90-day run chart with adjustable threshold */}
        <ChartSection title="90-Day Chaos Timeline — Run Chart" subtitle={`GREEN < 20 · CYAN < ${threshold} · YELLOW > 40 · RED > ${threshold} (your alert line) · drag slider to adjust`}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={filtered} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#55557a', fontSize: 9 }} tickFormatter={d => d % 15 === 0 ? `Day ${d}` : ''} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0,100]} />
              <Tooltip content={<ChartTip color={COLOR} />} />
              <ReferenceLine y={24.7} stroke="#66666660" strokeDasharray="4 4" label={{ value: 'baseline 24.7', position: 'right', fill: '#55557a', fontSize: 9 }} />
              <ReferenceLine y={threshold} stroke={`${COLOR}60`} strokeDasharray="3 3" label={{ value: `alert ${threshold}`, position: 'right', fill: COLOR, fontSize: 9 }} />
              <Bar dataKey="score" radius={[2,2,0,0]} name="Chaos score">
                {filtered.map((d, i) => <Cell key={i} fill={d.score > threshold ? '#f76a6a' : d.score > 40 ? '#f7c46a' : d.score < 15 ? '#6af79a' : '#6af7e8'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* By day of week */}
          <ChartSection title="Chaos by Day of Week" subtitle="Bar chart — which day is most chaotic?">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={byDow} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#55557a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0,60]} />
                <Tooltip content={<ChartTip color={COLOR} />} />
                <ReferenceLine y={24.7} stroke="#66666650" strokeDasharray="4 4" />
                <Bar dataKey="avg" radius={[3,3,0,0]} name="Avg chaos">
                  {byDow.map((d, i) => <Cell key={i} fill={d.avg > 35 ? '#f76a6a' : d.avg < 18 ? '#6af79a' : '#f7c46a'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartSection>

          {/* Hourly */}
          <ChartSection title="Chaos by Hour of Day" subtitle="Area chart — evening spike 18:00–22:00">
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={byHour} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="chG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={COLOR} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLOR} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: '#55557a', fontSize: 10 }} tickFormatter={h => h % 6 === 0 ? `${h}:00` : ''} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip color={COLOR} />} />
                <Area type="monotone" dataKey="chaos" stroke={COLOR} strokeWidth={2} fill="url(#chG)" dot={false} name="Chaos" activeDot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartSection>
        </div>

        {/* Pareto */}
        <ChartSection title="Pareto Chart — Which 20% of Causes Create 80% of Chaos?" subtitle="Fix the first 3 bars → address 94% of chaos variance · vital few vs trivial many">
          {drivers.map((d, i) => {
            const c = d.pct > 60 ? '#f76a6a' : d.pct > 45 ? '#f7c46a' : '#6af7e8'
            return <ParetoBar key={i} label={d.label} pct={d.pct} cumPct={d.cum} color={c} />
          })}
          <p className="text-[10px] text-text-faint mt-2 italic">← Fix first 3 drivers = fix 94% of chaos. Ignore the rest for now.</p>
        </ChartSection>

        {/* Heatmap */}
        <ChartSection title="Chaos Heatmap — 13 Week Calendar">
          <HeatCalendar data={heatCal} color="#f7c46a" weeks={13} />
        </ChartSection>

        {/* Anatomy timeline */}
        <ChartSection title="Anatomy of a High-Chaos Day (Reconstructed)">
          <Timeline color="#f76a6a" events={[
            { time: '07:15', label: 'Alarm snoozed 3×, exercise skipped', detail: 'Morning anchor missing. Alone raises same-day chaos baseline by +12 pts.' },
            { time: '09:30', label: 'Unplanned meeting added', detail: 'Context-switching cost: 40min recovery. Disrupts AM focus block cascade.' },
            { time: '12:45', label: 'Lunch skipped / eaten at desk', detail: 'Meal irregularity detected. Blood sugar variance +38% on these days.' },
            { time: '16:00', label: '3rd location of the day', detail: 'Threshold crossed: 3+ locations = chaos spike 82% of the time.' },
            { time: '20:00', label: 'Alcohol at social event', detail: 'r = 0.71 with next-day chaos. Predicts tomorrow\'s score at 88.7% confidence.' },
            { time: '23:45', label: 'Late sleep onset', detail: 'Sleep debt compounds. Next-day chaos projects to 47+ based on this pattern.' },
          ]} />
        </ChartSection>

        {/* Probability */}
        <ChartSection title="Probability of Chaos Spike — Conditional on Events">
          <ProbBar label="Alcohol + late sleep same night"       pct={84} color="#f76a6a" note="highest risk combo" />
          <ProbBar label="3+ locations in single day"           pct={73} color="#f7c46a" />
          <ProbBar label="Skipped breakfast + missed exercise"  pct={68} color="#f7c46a" />
          <ProbBar label="Unplanned events > 3 in day"         pct={62} color={COLOR} />
          <ProbBar label="Meeting scheduled before 9 AM"       pct={54} color={COLOR} />
          <ProbBar label="5+ scheduled events (structured day)" pct={18} color="#6af79a" note="↓ low chaos predictor" />
        </ChartSection>
      </div>
    </div>
  )
}
