import React, { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'
import { ChartTip, StatCard, ChartSection, Timeline, HeatCalendar } from '../ui/SharedComponents'
import { genresData } from '../../data/generators'

const COLOR = '#d06af7'

export const GenresTab: React.FC = () => {
  const { archetypes, transitions, heatCal } = useMemo(genresData, [])
  const [active, setActive] = useState('All')

  // Filter archetypes by active selection
  const visibleArchetypes = active === 'All'
    ? archetypes
    : archetypes.filter(a => a.name.split(' ')[0] === active)

  const metricsData = visibleArchetypes.map(a => ({
    name: a.name.split(' ')[0],
    mood: a.mood, energy: a.energy, focus: a.focus, enjoyment: a.enjoyment,
    color: a.color,
  }))

  return (
    <div className="space-y-0">
      <div className="flex items-center gap-3 px-6 py-2.5 flex-wrap" style={{ borderBottom: "1px solid #1e1e2e", background: "#0d0d14", flexShrink: 0 }}>
        <span className="text-[9px] font-mono uppercase tracking-widest text-text-faint">Archetype:</span>
        {['All', ...archetypes.map(a => a.name.split(' ')[0])].map(opt => (
          <button key={opt} onClick={() => setActive(opt)}
            className="text-[10px] px-3 py-1 rounded-full border font-mono transition-all"
            style={active === opt
              ? { color: COLOR, borderColor: `${COLOR}50`, background: `${COLOR}12` }
              : { color: '#666', borderColor: '#1e1e2e', background: 'none' }}>
            {opt}
          </button>
        ))}
      </div>

      <div className="p-6 space-y-5">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight mb-2"><span style={{ color: COLOR }}>5 behavioral archetypes</span> — stable over 6 months</h2>
          <p className="text-sm text-text-dim leading-relaxed max-w-2xl">Flow State Hunter gives your highest enjoyment (8.7/10) and best work output. The Recoverer is a required recharge — skipping it degrades the next Flow day by 31%. Social Butterfly triggers Recoverer mode 71% of the time.</p>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <StatCard label="Archetypes Found"  value="5"      sub="from 180 days of data"       color={COLOR}    icon="🧬" />
          <StatCard label="Flow Hunter"        value="8.7/10" sub="highest enjoyment mode"       color="#6af79a"  icon="🌊" />
          <StatCard label="Cluster Stability"  value="84.3%"  sub="6-month consistency"          color="#6af7e8"  icon="📊" />
          <StatCard label="Athlete Bonus"      value="+23%"   sub="next-day enjoyment lift"      color="#6af7e8"  icon="💪" />
          <StatCard label="Recoverer Cost"     value="−31%"   sub="flow degraded if skipped"     color="#f76a6a"  icon="😴" />
          <StatCard label="Social → Recover"  value="71%"    sub="chain probability"            color="#f7c46a"  icon="🔗" />
          <StatCard label="Night Owl Peak"     value="10 PM"  sub="creative mode trigger"        color="#7c6af7"  icon="🌙" />
          <StatCard label="Avg Block Length"   value="3.4 h"  sub="flow state duration"          color="#6af79a"  icon="⏱" />
        </div>

        {/* Distribution bar */}
        <ChartSection title="Archetype Distribution — Share of All Days">
          <div className="flex h-8 rounded-2xl overflow-hidden border border-border mb-3">
            {visibleArchetypes.map(a => (
              <div key={a.name} title={`${a.name}: ${a.pct}%`}
                className="flex items-center justify-center transition-all cursor-pointer hover:brightness-110"
                style={{ flex: a.pct, background: a.color }}>
                {a.pct > 12 && <span className="text-[10px] font-bold" style={{ color: 'rgba(0,0,0,0.65)' }}>{a.pct}%</span>}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 mt-2">
            {visibleArchetypes.map(a => (
              <div key={a.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: a.color }} />
                <span className="text-[10px] text-text-dim">{a.name} ({a.pct}%)</span>
              </div>
            ))}
          </div>
        </ChartSection>

        {/* Grouped bar — metrics per archetype */}
        <ChartSection title="Mood / Energy / Focus / Enjoyment by Archetype" subtitle={`Grouped bar chart · showing ${visibleArchetypes.length} of ${archetypes.length} archetypes · use filter above to isolate one`}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={metricsData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#9090b0', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#55557a', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 10]} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="mood"      fill="#7c6af7" radius={[2,2,0,0]} name="Mood" />
              <Bar dataKey="energy"    fill="#6af7e8" radius={[2,2,0,0]} name="Energy" />
              <Bar dataKey="focus"     fill="#d06af7" radius={[2,2,0,0]} name="Focus" />
              <Bar dataKey="enjoyment" fill="#6af79a" radius={[2,2,0,0]} name="Enjoyment" />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-4 mt-3">
            {[['#7c6af7','Mood'],['#6af7e8','Energy'],['#d06af7','Focus'],['#6af79a','Enjoyment']].map(([c,l]) => (
              <div key={l} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: c }} />
                <span className="text-[10px] text-text-faint">{l}</span>
              </div>
            ))}
          </div>
        </ChartSection>

        {/* Archetype detail cards */}
        <ChartSection title={`Archetype Deep Dive — ${active === "All" ? "All 5 Archetypes" : active}`}>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {visibleArchetypes.map(a => (
              <div key={a.name} className="p-4 rounded-xl border transition-all hover:scale-[1.01]"
                style={{ borderColor: `${a.color}25`, background: `${a.color}06` }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm text-text">{a.name}</span>
                  <div className="flex gap-2">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full" style={{ background: `${a.color}15`, color: a.color }}>{a.pct}% of days</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full" style={{ background: `${a.color}15`, color: a.color }}>{a.enjoyment}/10 enjoy</span>
                  </div>
                </div>
                <p className="text-[11px] text-text-faint mb-2">Peak: {a.peak} · Typical: {a.days} · Avg block: {a.duration}h</p>
                <div className="flex flex-wrap gap-1">
                  {a.events.map(ev => (
                    <span key={ev} className="text-[10px] font-mono px-2 py-0.5 rounded-lg border" style={{ borderColor: `${a.color}25`, color: a.color, background: `${a.color}08` }}>{ev}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ChartSection>

        {/* Transition table */}
        <ChartSection title="Day-to-Day Archetype Transitions — What Follows What?">
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  {['From archetype', 'Leads to', 'Probability', 'Signal'].map(h => (
                    <th key={h} className="text-left px-3 py-2 font-mono text-[9px] uppercase tracking-wider text-text-faint">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transitions.map((t, i) => (
                  <tr key={i} className="border-b border-border/40 hover:bg-white/[0.02] transition-colors">
                    <td className="px-3 py-2 text-text-dim">{t.from}</td>
                    <td className="px-3 py-2 font-semibold" style={{ color: t.color }}>{t.to}</td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                          <div className="h-full rounded-full" style={{ width: `${t.prob}%`, background: t.color }} />
                        </div>
                        <span className="font-mono font-bold text-[11px]" style={{ color: t.color }}>{t.prob}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-text-faint text-[11px]">
                      {t.prob > 60 ? '⚡ Strong' : t.prob > 40 ? '→ Moderate' : '~ Weak'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartSection>

        {/* Heatmap */}
        <ChartSection title="Archetype Activity Heatmap — 13 Week Calendar">
          <HeatCalendar data={heatCal} color={COLOR} weeks={13} />
        </ChartSection>

        {/* Timeline of conditions */}
        <ChartSection title="What Predicts Each Archetype (Preconditions)">
          <Timeline color={COLOR} events={[
            { time: 'Flow Hunter',       label: '7h+ sleep + morning exercise + single-location day',     detail: 'All 3 together → 74% probability of entering flow state. Missing any one drops it to 38%.',         score: 8.7 },
            { time: 'Night Owl Creator', label: 'Low social AM + creative momentum + no hard deadline',    detail: 'Ignites 2h after 9 PM on days with protected afternoon solitude. Often follows Athlete days.',       score: 7.9 },
            { time: 'Social Butterfly',  label: 'Weekend + 3+ social interactions + no major work block', detail: 'Strong enjoyment while active, but requires Recoverer mode the next day 71% of the time.',          score: 7.4 },
            { time: 'Athlete Mode',      label: 'Early alarm + gym before 7:30 AM',                        detail: 'Strongest single archetype signal. Day-after enjoyment +23% above your average. Easiest to schedule.', score: 7.1 },
            { time: 'The Recoverer',     label: 'Follows Social Butterfly or high-chaos day',              detail: 'Necessary biological reset. Skipping it when the body needs it degrades the next Flow day by 31%.', score: 6.2 },
          ]} />
        </ChartSection>
      </div>
    </div>
  )
}
