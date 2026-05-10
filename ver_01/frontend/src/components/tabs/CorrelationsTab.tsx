import React, { useMemo, useState } from 'react'
import { BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, ResponsiveContainer, Cell } from 'recharts'
import { ChartTip, StatCard, ChartSection, InsightCard } from '../ui/SharedComponents'
import { correlationsData } from '../../data/generators'

const COLOR = '#6af7e8'

export const CorrelationsTab: React.FC = () => {
  const { matrix, lagData, scatter } = useMemo(correlationsData, [])
  const [showFilter, setShowFilter] = useState<'all' | 'positive' | 'negative' | 'strong'>('all')

  const filtered = matrix.filter(d => {
    if (showFilter === 'positive') return d.r > 0
    if (showFilter === 'negative') return d.r < 0
    if (showFilter === 'strong')   return Math.abs(d.r) >= 0.5
    return true
  })
  const sorted = [...filtered].sort((a, b) => b.r - a.r)

  const filterOptions: { key: typeof showFilter; label: string }[] = [
    { key: 'all',      label: 'All pairs' },
    { key: 'positive', label: 'Positive only' },
    { key: 'negative', label: 'Negative only' },
    { key: 'strong',   label: '|r| > 0.5' },
  ]

  return (
    <div className="space-y-0">
      <div className="flex items-center gap-3 px-6 py-2.5 flex-wrap" style={{ borderBottom: "1px solid #1e1e2e", background: "#0d0d14", flexShrink: 0 }}>
        <span className="text-[9px] font-mono uppercase tracking-widest text-text-faint">Show:</span>
        {filterOptions.map(({ key, label }) => (
          <button key={key} onClick={() => setShowFilter(key)}
            className="text-[10px] px-3 py-1 rounded-full border font-mono transition-all"
            style={showFilter === key
              ? { color: COLOR, borderColor: `${COLOR}50`, background: `${COLOR}12` }
              : { color: '#666', borderColor: '#1e1e2e', background: 'none' }}>
            {label}
          </button>
        ))}
        <span className="text-[10px] text-text-faint ml-2">showing {filtered.length} of {matrix.length} pairs</span>
      </div>

      <div className="p-6 space-y-5">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight mb-2">Sleep and mood share your <span style={{ color: COLOR }}>strongest signal (r=0.73)</span></h2>
          <p className="text-sm text-text-dim leading-relaxed max-w-2xl">Social time the day before predicts tomorrow's energy better than caffeine. Alcohol and sleep quality form your most destructive negative pair at r = −0.67.</p>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <StatCard label="Sleep → Mood"    value="r = 0.73"  sub="53% of mood variance explained" color={COLOR}    icon="💤" />
          <StatCard label="Social → Energy" value="r = 0.61"  sub="beats caffeine (r=0.33)"        color="#6af79a"  icon="🎉" />
          <StatCard label="Alcohol → Sleep" value="r = −0.67" sub="strongest negative link"        color="#f76a6a"  icon="🍺" />
          <StatCard label="Screen → Sleep"  value="r = −0.58" sub="evening screen harm"            color="#f7c46a"  icon="📱" />
        </div>

        {/* Ranked bar chart */}
        <ChartSection
          title="Correlation Strengths — Ranked Bar Chart"
          subtitle={`GREEN = positive · RED = negative · longer = stronger · ${filtered.length} pair${filtered.length !== 1 ? 's' : ''} shown`}>
          {sorted.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-text-faint text-sm">No pairs match this filter</div>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(180, sorted.length * 36)}>
              <BarChart data={sorted} layout="vertical" margin={{ top: 5, right: 60, left: 90, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" horizontal={false} />
                <XAxis type="number" domain={[-1, 1]} tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v.toFixed(1)} />
                <YAxis type="category" dataKey={(d: any) => `${d.a} → ${d.b}`} width={90} tick={{ fill: '#9090b0', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip color={COLOR} />} />
                <ReferenceLine x={0} stroke="#2a2a3e" />
                <Bar dataKey="r" radius={3} name="r value">
                  {sorted.map((d, i) => <Cell key={i} fill={d.r > 0 ? 'rgba(106,247,154,0.8)' : 'rgba(247,106,106,0.8)'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartSection>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <ChartSection title="Lag Structure — Sleep × Mood" subtitle="Peak at 12h lag — sleep tonight predicts noon mood tomorrow">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={lagData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
                <XAxis dataKey="lag" tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 1]} />
                <Tooltip content={<ChartTip color={COLOR} />} />
                <Bar dataKey="r" radius={3} name="r value">
                  {lagData.map((d, i) => <Cell key={i} fill={d.r === 0.73 ? '#6af79a' : `${COLOR}80`} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartSection>

          <ChartSection title="Scatter — Sleep Duration × Next-Day Mood" subtitle="Each dot = one day (n=60) · upward slope confirms r=0.73">
            <ResponsiveContainer width="100%" height={180}>
              <ScatterChart margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                <XAxis type="number" dataKey="x" name="Sleep (min)" tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="number" dataKey="y" name="Mood" tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<ChartTip color={COLOR} />} />
                <Scatter data={scatter} fill={COLOR} fillOpacity={0.6} name="Days" />
              </ScatterChart>
            </ResponsiveContainer>
          </ChartSection>
        </div>

        <ChartSection title="Actionable Insights — Ranked by Leverage">
          <InsightCard rank={1} color={COLOR}    title="Protect sleep above all else"     detail="Sleep explains 53% of mood variance (r=0.73). A 1-hour improvement predicts +0.7 mood. Highest-leverage variable you control."            impact="HIGH" />
          <InsightCard rank={2} color="#6af79a"  title="Social time is a battery charge"  detail="Yesterday's social time predicts tomorrow's energy better than caffeine (r=0.61 vs 0.33). Prioritize 2× meaningful social per week."      impact="HIGH" />
          <InsightCard rank={3} color="#f76a6a"  title="Alcohol breaks sleep architecture" detail="Even 2 drinks degrades sleep quality (r=−0.67). Your chaos-sleep-mood cascade amplifies this across the following 36 hours."             impact="HIGH" />
          <InsightCard rank={4} color="#f7c46a"  title="Sugar has a 6–8h delayed crash"   detail="Peak negative correlation with energy hits 6–8h after intake. Afternoon sugar → evening energy collapse."                               impact="MED" />
          <InsightCard rank={5} color="#d06af7"  title="Evening screens delay melatonin"  detail="r = −0.58 with sleep quality. Cutting screens 45min before bed predicts +0.4 enjoyment point improvement."                              impact="MED" />
        </ChartSection>
      </div>
    </div>
  )
}
