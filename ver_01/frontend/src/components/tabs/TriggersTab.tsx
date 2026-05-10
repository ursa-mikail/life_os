import React, { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell } from 'recharts'
import { ChartTip, StatCard, ChartSection, ProbBar } from '../ui/SharedComponents'
import { triggersData } from '../../data/generators'

const COLOR = '#f7c46a'

type TypeFilter = 'all' | 'positive' | 'negative'

export const TriggersTab: React.FC = () => {
  const { chains, hourlyFreq } = useMemo(triggersData, [])
  const [minConf, setMinConf] = useState(60)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')

  const filtered = chains.filter(c =>
    c.conf >= minConf &&
    (typeFilter === 'all' || (typeFilter === 'positive' ? c.positive : !c.positive))
  )
  const confSorted = [...filtered].sort((a, b) => b.conf - a.conf)

  const typeOptions: { key: TypeFilter; label: string }[] = [
    { key: 'all',      label: 'All chains' },
    { key: 'positive', label: 'Positive only' },
    { key: 'negative', label: 'Negative only' },
  ]

  return (
    <div className="space-y-0">
      <div className="flex items-center gap-3 px-6 py-2.5 flex-wrap" style={{ borderBottom: "1px solid #1e1e2e", background: "#0d0d14", flexShrink: 0 }}>
        <span className="text-[9px] font-mono uppercase tracking-widest text-text-faint">Min confidence:</span>
        <input type="range" min={50} max={95} value={minConf} onChange={e => setMinConf(+e.target.value)}
          className="w-28" style={{ accentColor: COLOR }} />
        <span className="font-mono text-xs font-bold" style={{ color: COLOR }}>{minConf}%</span>
        <span className="text-[9px] font-mono uppercase tracking-widest text-text-faint ml-4">Type:</span>
        {typeOptions.map(({ key, label }) => (
          <button key={key} onClick={() => setTypeFilter(key)}
            className="text-[10px] px-3 py-1 rounded-full border font-mono transition-all"
            style={typeFilter === key
              ? { color: COLOR, borderColor: `${COLOR}50`, background: `${COLOR}12` }
              : { color: '#666', borderColor: '#1e1e2e', background: 'none' }}>
            {label}
          </button>
        ))}
        <span className="text-[10px] text-text-faint ml-1">({filtered.length} of {chains.length})</span>
      </div>

      <div className="p-6 space-y-5">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight mb-2">
            <span style={{ color: COLOR }}>{filtered.length} causal chain{filtered.length !== 1 ? 's' : ''}</span> matching filters
          </h2>
          <p className="text-sm text-text-dim leading-relaxed max-w-2xl">Stress → sugar craving is your fastest harmful chain (88.7% confidence). Flow state → satisfaction is your strongest positive trigger. Breaking the Stress loop has the highest leverage on overall wellbeing.</p>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <StatCard label="Matching Chains" value={filtered.length}  sub={`>${minConf}% conf · ${typeFilter}`}  color={COLOR}    icon="⛓️" />
          <StatCard label="Top Trigger"     value="Stress"           sub="3 downstream effects"                 color="#f76a6a"  icon="🔥" />
          <StatCard label="Fastest Chain"   value="5 min"            sub="cold shower → alertness 87.1%"        color="#6af7e8"  icon="⚡" />
          <StatCard label="Most Observed"   value="Exercise"         sub="71× seen, 68.9% conf"                 color="#6af79a"  icon="💪" />
        </div>

        {/* Table */}
        <ChartSection title="Causal Chains — Ranked by Confidence">
          {filtered.length === 0 ? (
            <div className="flex items-center justify-center h-24 text-text-faint text-sm">No chains match these filters — try lowering the confidence threshold or changing the type filter.</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    {['Trigger', '→ Mechanism', 'Outcome', 'Lag', 'Confidence', 'Seen'].map(h => (
                      <th key={h} className="text-left px-3 py-2 font-mono text-[9px] uppercase tracking-wider text-text-faint">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {confSorted.map((c, i) => {
                    const cc = c.conf >= 85 ? '#6af79a' : c.conf >= 70 ? COLOR : '#f76a6a'
                    const lag = c.lag < 1 ? `${Math.round(c.lag * 60)}m` : `${c.lag}h`
                    return (
                      <tr key={i} className="border-b border-border/40 hover:bg-white/[0.02] transition-colors">
                        <td className="px-3 py-2 font-semibold text-text">{c.trigger}</td>
                        <td className="px-3 py-2 font-mono text-[10px] text-text-faint">{c.mechanism}</td>
                        <td className="px-3 py-2" style={{ color: cc }}>{c.target}</td>
                        <td className="px-3 py-2 font-mono text-text-faint">{lag}</td>
                        <td className="px-3 py-2 font-mono font-bold" style={{ color: cc }}>{c.conf.toFixed(0)}%</td>
                        <td className="px-3 py-2 font-mono text-text-faint">{c.seen}×</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </ChartSection>

        {/* Confidence bar chart */}
        {filtered.length > 0 && (
          <ChartSection title="Confidence Distribution" subtitle="GREEN ≥85% = act now · YELLOW ≥70% = monitor · RED <70% = weak signal">
            <ResponsiveContainer width="100%" height={Math.max(120, confSorted.length * 34)}>
              <BarChart data={confSorted} layout="vertical" margin={{ top: 5, right: 80, left: 110, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" horizontal={false} />
                <XAxis type="number" domain={[50, 100]} tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="trigger" width={110} tick={{ fill: '#9090b0', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip color={COLOR} />} />
                <Bar dataKey="conf" radius={3} name="Confidence %">
                  {confSorted.map((d, i) => (
                    <Cell key={i} fill={d.conf >= 85 ? 'rgba(106,247,154,0.8)' : d.conf >= 70 ? 'rgba(247,196,106,0.8)' : 'rgba(247,106,106,0.8)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartSection>
        )}

        {/* Chain anatomy */}
        {filtered.length > 0 && (
          <ChartSection title="Chain Anatomy — Top Results">
            {confSorted.slice(0, 3).map((c, i) => {
              const cc = c.conf >= 85 ? '#6af79a' : c.positive ? '#6af7e8' : '#f76a6a'
              const lag = c.lag < 1 ? `${Math.round(c.lag * 60)} min` : `${c.lag}h`
              return (
                <div key={i} className="flex gap-3 p-4 rounded-xl border mb-3" style={{ borderColor: '#1e1e2e', background: 'rgba(255,255,255,0.008)' }}>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-text">{c.trigger} → {c.target}</span>
                      <div className="flex gap-2">
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full border" style={{ color: cc, borderColor: `${cc}35`, background: `${cc}12` }}>{c.conf.toFixed(0)}% conf</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full border border-border text-text-faint">{lag} lag</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full border" style={{ color: c.positive ? '#6af79a' : '#f76a6a', borderColor: c.positive ? '#6af79a35' : '#f76a6a35', background: c.positive ? '#6af79a10' : '#f76a6a10' }}>
                          {c.positive ? '+ positive' : '− negative'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {[c.trigger, c.mechanism, c.target].map((s, si) => (
                        <React.Fragment key={si}>
                          <span className="text-[10px] font-mono px-2 py-1 rounded-lg border" style={{ color: cc, borderColor: `${cc}25`, background: `${cc}10` }}>{s}</span>
                          {si < 2 && <span className="text-text-faint text-xs">→</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </ChartSection>
        )}

        {/* Hourly */}
        <ChartSection title="When Triggers Fire — Hourly Frequency" subtitle="Evening 18:00–22:00 is the danger window · 4.1 triggers/hour on average">
          <ResponsiveContainer width="100%" height={170}>
            <BarChart data={hourlyFreq} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill: '#55557a', fontSize: 9 }} tickFormatter={h => h % 6 === 0 ? `${h}:00` : ''} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip color={COLOR} />} />
              <Bar dataKey="triggers" radius={[2, 2, 0, 0]} name="Triggers/h">
                {hourlyFreq.map((d, i) => <Cell key={i} fill={d.triggers > 4 ? '#f76a6a' : d.triggers > 3 ? COLOR : '#6af7e8'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>

        <ChartSection title="Intervention Probabilities — If You Break Each Chain">
          <ProbBar label="Breaking Stress→Sugar loop (meditation + walk)"   pct={72} color="#6af79a" note="highest wellbeing gain" />
          <ProbBar label="Eliminating Late Screen→Poor Sleep (curfew)"      pct={68} color="#6af79a" />
          <ProbBar label="Protecting Exercise→Better Mood (schedule lock)"  pct={81} color={COLOR}   note="easiest to sustain" />
          <ProbBar label="Avoiding Alcohol→Chaos cascade (reduce freq)"     pct={63} color="#6af7e8" />
          <ProbBar label="Fixing Missed Meal→Low Energy (meal prep)"        pct={58} color="#f7c46a" />
        </ChartSection>
      </div>
    </div>
  )
}
