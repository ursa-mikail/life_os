import React from 'react'

// ── Shared tooltip ─────────────────────────────────────────────────────────
export const ChartTip = ({ active, payload, label, color }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-panel border border-border2 rounded-xl px-3 py-2 shadow-2xl text-xs"
      style={{ borderColor: '#2a2a3e', background: '#11111a' }}>
      {label && <p className="font-mono text-text-faint mb-1 text-[10px] uppercase tracking-wider">{label}</p>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: p.color || color || '#7c6af7' }} />
          <span className="text-text-dim capitalize">{p.name || p.dataKey}</span>
          <span className="font-mono font-bold text-text ml-auto pl-4">
            {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── Stat card ──────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  color: string
  delta?: string
  icon?: string
}
export const StatCard = ({ label, value, sub, color, delta, icon }: StatCardProps) => (
  <div className="relative overflow-hidden p-4 rounded-2xl border transition-all duration-200 hover:scale-[1.02] cursor-default"
    style={{ borderColor: `${color}28`, background: `${color}08` }}>
    <div className="absolute -top-5 -right-5 w-20 h-20 rounded-full opacity-10 blur-3xl" style={{ background: color }} />
    <div className="relative">
      {icon && <div className="text-xl mb-2">{icon}</div>}
      <div className="text-[9px] font-mono uppercase tracking-widest mb-1.5" style={{ color: `${color}99` }}>{label}</div>
      <div className="flex items-end gap-2 mb-1">
        <span className="font-mono font-bold text-xl leading-none" style={{ color }}>{value}</span>
        {delta && <span className="text-[10px] font-mono mb-0.5" style={{ color }}>{delta}</span>}
      </div>
      {sub && <div className="text-[11px] text-text-faint">{sub}</div>}
    </div>
  </div>
)

// ── Section header ─────────────────────────────────────────────────────────
export const SH = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[9px] font-mono uppercase tracking-widest mb-3 mt-1" style={{ color: '#55557a' }}>{children}</div>
)

// ── Chart section wrapper ──────────────────────────────────────────────────
interface ChartSectionProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  actions?: React.ReactNode
  color?: string
  className?: string
}
export const ChartSection = ({ title, subtitle, children, actions, color, className }: ChartSectionProps) => (
  <div className={`rounded-2xl border p-5 mb-5 ${className || ''}`}
    style={{ background: '#11111a', borderColor: color ? `${color}22` : '#1e1e2e' }}>
    <div className="flex items-start justify-between mb-4">
      <div>
        <div className="text-sm font-semibold text-text">{title}</div>
        {subtitle && <div className="text-[11px] text-text-faint mt-0.5">{subtitle}</div>}
      </div>
      {actions && <div className="flex gap-2 flex-shrink-0 ml-4">{actions}</div>}
    </div>
    {children}
  </div>
)

// ── Legend ─────────────────────────────────────────────────────────────────
export const Legend = ({ items }: { items: { color: string; label: string; dash?: boolean }[] }) => (
  <div className="flex flex-wrap gap-4 mt-3">
    {items.map(item => (
      <div key={item.label} className="flex items-center gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color, opacity: item.dash ? 0.5 : 1 }} />
        <span className="text-[10px] text-text-faint">{item.label}</span>
      </div>
    ))}
  </div>
)

// ── Probability bar ────────────────────────────────────────────────────────
interface ProbBarProps { label: string; pct: number; color: string; note?: string }
export const ProbBar = ({ label, pct, color, note }: ProbBarProps) => (
  <div className="mb-3">
    <div className="flex items-center justify-between mb-1.5">
      <span className="text-[11px] text-text-dim">{label}</span>
      <div className="flex items-center gap-2">
        {note && <span className="text-[10px] text-text-faint">{note}</span>}
        <span className="text-[11px] font-mono font-bold" style={{ color }}>{pct}%</span>
      </div>
    </div>
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
      <div className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}60, ${color})` }} />
    </div>
  </div>
)

// ── Timeline ───────────────────────────────────────────────────────────────
interface TimelineEvent { time: string; label: string; detail: string; score?: number }
export const Timeline = ({ events, color }: { events: TimelineEvent[]; color: string }) => (
  <div className="relative space-y-4 pl-5">
    <div className="absolute left-2 top-2 bottom-2 w-px"
      style={{ background: `linear-gradient(to bottom, ${color}60, transparent)` }} />
    {events.map((e, i) => (
      <div key={i} className="relative">
        <div className="absolute -left-3.5 top-1 w-2 h-2 rounded-full border"
          style={{ background: `${color}25`, borderColor: `${color}80` }} />
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[10px] font-mono text-text-faint">{e.time}</span>
          {e.score !== undefined && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full"
              style={{ background: `${color}15`, color }}>{e.score}/10</span>
          )}
        </div>
        <p className="text-xs font-semibold text-text mb-0.5">{e.label}</p>
        <p className="text-[11px] text-text-faint leading-relaxed">{e.detail}</p>
      </div>
    ))}
  </div>
)

// ── Heatmap calendar ───────────────────────────────────────────────────────
export const HeatCalendar = ({ data, color, weeks = 13 }: { data: number[]; color: string; weeks?: number }) => {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const max = Math.max(...data, 1)
  return (
    <div>
      <div className="flex gap-0.5 mb-1">
        {days.map((d, i) => <div key={i} className="w-4 text-center text-[9px] font-mono" style={{ color: '#55557a' }}>{d}</div>)}
      </div>
      <div className="flex gap-0.5">
        {Array.from({ length: weeks }, (_, w) => (
          <div key={w} className="flex flex-col gap-0.5">
            {Array.from({ length: 7 }, (_, d) => {
              const idx = w * 7 + d
              const val = data[idx] ?? 0
              const alpha = val === 0 ? 0.05 : 0.1 + (val / max) * 0.8
              return (
                <div key={d} className="w-4 h-4 rounded-sm cursor-pointer transition-all hover:scale-125"
                  style={{ background: color, opacity: alpha }}
                  title={`Week ${w + 1}, ${days[d]}: ${val.toFixed(1)}`} />
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2">
        <span className="text-[9px]" style={{ color: '#55557a' }}>Less</span>
        {[0.1, 0.28, 0.46, 0.64, 0.85].map((a, i) => (
          <div key={i} className="w-3.5 h-3.5 rounded-sm" style={{ background: color, opacity: a }} />
        ))}
        <span className="text-[9px]" style={{ color: '#55557a' }}>More</span>
      </div>
    </div>
  )
}

// ── Table row with bar ─────────────────────────────────────────────────────
export const TableRow = ({ label, value, max, color, right }: { label: string; value: number; max: number; color: string; right?: string }) => (
  <div className="flex items-center gap-3 py-1.5 group hover:bg-white/[0.02] px-2 rounded-lg transition-colors">
    <div className="w-36 text-[11px] text-text-dim truncate flex-shrink-0">{label}</div>
    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(value / max) * 100}%`, background: color }} />
    </div>
    <div className="w-16 text-right text-[11px] font-mono text-text-faint flex-shrink-0">{right || value.toFixed(1)}</div>
  </div>
)

// ── Mini badge ─────────────────────────────────────────────────────────────
export const Badge = ({ children, color }: { children: React.ReactNode; color: string }) => (
  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full border"
    style={{ color, borderColor: `${color}35`, background: `${color}12` }}>{children}</span>
)

// ── Data table ─────────────────────────────────────────────────────────────
export const DataTable = ({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) => (
  <div className="overflow-x-auto rounded-xl border" style={{ borderColor: '#1e1e2e' }}>
    <table className="w-full text-xs border-collapse">
      <thead>
        <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid #1e1e2e' }}>
          {headers.map((h, i) => (
            <th key={i} className="text-left px-3 py-2 font-mono text-[9px] uppercase tracking-wider" style={{ color: '#55557a' }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="transition-colors hover:bg-white/[0.02]"
            style={{ borderBottom: '1px solid rgba(30,30,46,0.6)' }}>
            {row.map((cell, j) => (
              <td key={j} className="px-3 py-2">{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

// ── Insight card ───────────────────────────────────────────────────────────
interface InsightCardProps {
  rank: number; color: string; title: string; detail: string; impact?: string
}
export const InsightCard = ({ rank, color, title, detail, impact }: InsightCardProps) => (
  <div className="flex gap-3 p-4 rounded-xl border mb-3 transition-all hover:bg-white/[0.01]"
    style={{ borderColor: '#1e1e2e', background: 'rgba(255,255,255,0.008)' }}>
    <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-bold"
      style={{ background: `${color}15`, color, border: `1px solid ${color}35` }}>{rank}</div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-1">
        <p className="text-sm font-semibold text-text">{title}</p>
        {impact && <Badge color={color}>{impact}</Badge>}
      </div>
      <p className="text-[11px] text-text-dim leading-relaxed">{detail}</p>
    </div>
  </div>
)

// ── Mini tab group ─────────────────────────────────────────────────────────
export const MiniTabs = ({ options, active, onChange, color }: {
  options: string[]; active: string; onChange: (v: string) => void; color: string
}) => (
  <div className="flex gap-1">
    {options.map(opt => (
      <button key={opt} onClick={() => onChange(opt)}
        className="text-[10px] px-2.5 py-1 rounded-lg font-mono transition-all"
        style={active === opt
          ? { background: `${color}18`, color, border: `1px solid ${color}40` }
          : { color: '#666', border: '1px solid #1e1e2e', background: 'none' }}>
        {opt}
      </button>
    ))}
  </div>
)

// ── Pareto bar ─────────────────────────────────────────────────────────────
export const ParetoBar = ({ label, pct, cumPct, color }: { label: string; pct: number; cumPct: number; color: string }) => (
  <div className="flex items-center gap-2 mb-2">
    <div className="text-[11px] text-text-dim w-44 flex-shrink-0 truncate">{label}</div>
    <div className="flex-1 h-6 rounded overflow-hidden relative" style={{ background: 'rgba(255,255,255,0.04)' }}>
      <div className="h-full flex items-center pl-2" style={{ width: `${pct}%`, background: color }}>
        <span className="text-[10px] font-mono font-bold" style={{ color: 'rgba(0,0,0,0.6)' }}>{pct}%</span>
      </div>
    </div>
    <div className="text-[10px] font-mono w-9 text-right flex-shrink-0"
      style={{ color: cumPct >= 80 ? '#6af79a' : '#55557a' }}>{cumPct}%</div>
  </div>
)

// ── Bullet graph row ───────────────────────────────────────────────────────
export const BulletRow = ({ label, actual, target, max, color: _color }: {
  label: string; actual: number; target: number; max: number; color: string
}) => {
  const ahead = actual >= target
  const actualPct = (actual / max) * 100
  const targetPct = (target / max) * 100
  const c = ahead ? '#6af79a' : '#f76a6a'
  return (
    <div className="flex items-center gap-3 mb-3">
      <div className="text-[11px] text-text-dim w-28 flex-shrink-0">{label}</div>
      <div className="flex-1 h-5 rounded relative overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <div className="absolute top-0 bottom-0 rounded" style={{ width: `${Math.min(targetPct + 10, 100)}%`, background: 'rgba(106,247,154,0.06)', borderRight: '2px dashed rgba(106,247,154,0.4)' }} />
        <div className="absolute top-1 bottom-1 left-0 rounded" style={{ width: `${actualPct}%`, background: c }} />
        <div className="absolute top-0 bottom-0 w-0.5 bg-white opacity-70" style={{ left: `${targetPct}%` }} />
      </div>
      <div className="text-[10px] font-mono w-20 text-right flex-shrink-0" style={{ color: c }}>
        {actual} / {target} {ahead ? '✓' : '↓'}
      </div>
    </div>
  )
}
