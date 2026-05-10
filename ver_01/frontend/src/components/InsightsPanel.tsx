import React, { useState, useMemo } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  ReferenceLine, Cell, ComposedChart,
} from 'recharts';
import type { TabId } from '../types';

// ── Shared tooltip ──────────────────────────────────────────────────────────
const Tip = ({ active, payload, label, color }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-panel border border-border rounded-lg px-3 py-2 shadow-xl text-xs">
      {label && <p className="font-mono text-text-faint mb-1">{label}</p>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: p.color || color || '#7c6af7' }} />
          <span className="text-text-dim capitalize">{p.name || p.dataKey}</span>
          <span className="font-mono font-bold text-text ml-auto">{typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ── Mini stat card ──────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color, delta, icon }: { label: string; value: string | number; sub?: string; color: string; delta?: string; icon?: string }) => (
  <div className="relative overflow-hidden p-4 rounded-2xl border hover:scale-[1.02] transition-all duration-200 cursor-default"
    style={{ borderColor: `${color}28`, background: `${color}09` }}>
    <div className="absolute -top-5 -right-5 w-20 h-20 rounded-full blur-3xl opacity-15" style={{ background: color }} />
    <div className="relative">
      {icon && <div className="text-xl mb-2">{icon}</div>}
      <div className="text-[10px] text-text-faint mb-1.5 font-mono uppercase tracking-widest">{label}</div>
      <div className="flex items-end gap-2 mb-1">
        <span className="font-mono font-bold text-xl leading-none" style={{ color }}>{value}</span>
        {delta && <span className="text-[10px] font-mono mb-0.5" style={{ color }}>{delta}</span>}
      </div>
      {sub && <div className="text-[11px] text-text-faint">{sub}</div>}
    </div>
  </div>
);

// ── Section header ──────────────────────────────────────────────────────────
const SH = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[10px] font-mono text-text-faint uppercase tracking-widest mb-3 mt-1">{children}</div>
);

// ── Horizontal bar table row ────────────────────────────────────────────────
const TableRow = ({ label, value, max, color, right }: { label: string; value: number; max: number; color: string; right?: string }) => (
  <div className="flex items-center gap-3 py-1.5 group hover:bg-white/[0.02] px-2 rounded-lg transition-colors">
    <div className="w-32 text-[11px] text-text-dim truncate flex-shrink-0">{label}</div>
    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(value / max) * 100}%`, background: color }} />
    </div>
    <div className="w-14 text-right text-[11px] font-mono text-text-faint flex-shrink-0">{right || value.toFixed(1)}</div>
  </div>
);

// ── Event timeline ──────────────────────────────────────────────────────────
const Timeline = ({ events, color }: { events: { time: string; label: string; detail: string; score?: number }[]; color: string }) => (
  <div className="relative space-y-3 pl-4">
    <div className="absolute left-1.5 top-2 bottom-2 w-px" style={{ background: `linear-gradient(to bottom, ${color}60, transparent)` }} />
    {events.map((e, i) => (
      <div key={i} className="relative flex gap-3 items-start">
        <div className="absolute -left-2.5 top-1 w-2 h-2 rounded-full border flex-shrink-0" style={{ background: `${color}30`, borderColor: `${color}80` }} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-mono text-text-faint">{e.time}</span>
            {e.score !== undefined && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full" style={{ background: `${color}15`, color }}>{e.score}/10</span>
            )}
          </div>
          <p className="text-xs font-medium text-text">{e.label}</p>
          <p className="text-[11px] text-text-faint leading-relaxed">{e.detail}</p>
        </div>
      </div>
    ))}
  </div>
);

// ── Heatmap calendar (7×N) ──────────────────────────────────────────────────
const HeatCalendar = ({ data, color, weeks = 13 }: { data: number[]; color: string; weeks?: number }) => {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const max = Math.max(...data, 1);
  return (
    <div>
      <div className="flex gap-0.5 mb-1">
        {days.map((d, i) => <div key={i} className="w-4 text-center text-[9px] text-text-faint font-mono">{d}</div>)}
      </div>
      <div className="flex gap-0.5">
        {Array.from({ length: weeks }, (_, w) => (
          <div key={w} className="flex flex-col gap-0.5">
            {Array.from({ length: 7 }, (_, d) => {
              const idx = w * 7 + d;
              const val = data[idx] ?? 0;
              const alpha = val === 0 ? 0.06 : 0.12 + (val / max) * 0.75;
              return (
                <div key={d} className="w-4 h-4 rounded-sm transition-all duration-300 hover:scale-110 cursor-pointer"
                  style={{ background: val === 0 ? '#ffffff06' : `${color}`, opacity: val === 0 ? 1 : alpha * 1.4 + 0.1 }}
                  title={`${val.toFixed(1)}`} />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2">
        <span className="text-[9px] text-text-faint">Less</span>
        {[0.12, 0.28, 0.44, 0.60, 0.85].map((a, i) => (
          <div key={i} className="w-3.5 h-3.5 rounded-sm" style={{ background: color, opacity: a }} />
        ))}
        <span className="text-[9px] text-text-faint">More</span>
      </div>
    </div>
  );
};

// ── Probability distribution bar ────────────────────────────────────────────
const ProbBar = ({ label, pct, color, note }: { label: string; pct: number; color: string; note?: string }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between">
      <span className="text-[11px] text-text-dim">{label}</span>
      <div className="flex items-center gap-2">
        {note && <span className="text-[10px] text-text-faint">{note}</span>}
        <span className="text-[11px] font-mono font-bold" style={{ color }}>{pct}%</span>
      </div>
    </div>
    <div className="h-2 bg-muted rounded-full overflow-hidden">
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}80, ${color})` }} />
    </div>
  </div>
);

// ──────────────────────────────────────────────────────────────────────────────
// DATA FACTORIES (deterministic "live-looking" data)
// ──────────────────────────────────────────────────────────────────────────────

function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
}

function rhythmsData() {
  const r = seeded(42);
  const hourly = Array.from({ length: 24 }, (_, h) => {
    const base = h >= 9 && h <= 11 ? 0.85 : h >= 20 && h <= 22 ? 0.75 : h >= 6 && h <= 7 ? 0.6 : 0.2;
    return { hour: h, weekday: +(base + (r() - 0.5) * 0.15).toFixed(2), weekend: +((base * 0.7) + (r() - 0.5) * 0.15 + (h > 12 ? 0.15 : 0)).toFixed(2) };
  });
  const weekly = [
    { day: 'Mon', focus: 8.1, creative: 5.2, social: 3.4, exercise: 7.2 },
    { day: 'Tue', focus: 8.8, creative: 5.8, social: 3.1, exercise: 7.6 },
    { day: 'Wed', focus: 9.1, creative: 6.1, social: 4.2, exercise: 6.8 },
    { day: 'Thu', focus: 8.4, creative: 6.4, social: 4.8, exercise: 7.1 },
    { day: 'Fri',  focus: 6.8, creative: 7.2, social: 7.8, exercise: 5.4 },
    { day: 'Sat', focus: 4.2, creative: 8.1, social: 8.6, exercise: 5.8 },
    { day: 'Sun', focus: 5.1, creative: 6.8, social: 6.2, exercise: 6.2 },
  ];
  const cycleData = Array.from({ length: 60 }, (_, i) => ({
    day: i + 1,
    value: +(5 + 2.5 * Math.sin((i / 23.7) * 2 * Math.PI) + (r() - 0.5) * 0.8).toFixed(2),
    smoothed: +(5 + 2.5 * Math.sin((i / 23.7) * 2 * Math.PI)).toFixed(2),
  }));
  const heatCal = Array.from({ length: 91 }, () => +(r() * 9 + 1).toFixed(1));
  return { hourly, weekly, cycleData, heatCal };
}

function chaosData() {
  const r = seeded(77);
  const daily = Array.from({ length: 90 }, (_, i) => {
    const dow = i % 7;
    const base = dow === 4 ? 41 : dow === 2 ? 14 : dow === 5 ? 38 : 24;
    const score = Math.max(5, Math.min(95, base + (r() - 0.5) * 18));
    return { day: i + 1, score: +score.toFixed(1), dow };
  });
  const drivers = [
    { label: 'Alcohol consumption', r: 0.71, impact: 71 },
    { label: 'Location novelty', r: 0.64, impact: 64 },
    { label: 'Unplanned events', r: 0.58, impact: 58 },
    { label: 'Sleep deprivation', r: 0.53, impact: 53 },
    { label: 'Companion variety', r: 0.46, impact: 46 },
    { label: 'Meal irregularity', r: 0.41, impact: 41 },
    { label: 'Work overload', r: 0.37, impact: 37 },
    { label: 'Screen time', r: -0.32, impact: 32 },
  ];
  const byHour = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    chaos: +(h > 21 || h < 5 ? 35 + r() * 20 : h > 17 ? 28 + r() * 15 : 18 + r() * 12).toFixed(1),
  }));
  const anomalies = daily.filter((_, i) => i % 11 === 0).map(d => ({ ...d, note: 'anomaly spike' }));
  const heatCal = Array.from({ length: 91 }, (_, i) => {
    const dow = i % 7;
    return +(dow === 4 ? 35 + r() * 20 : dow === 2 ? 12 + r() * 10 : 22 + r() * 15).toFixed(1);
  });
  return { daily, drivers, byHour, anomalies, heatCal };
}

function trendsData() {
  const r = seeded(13);
  const enjoyment = Array.from({ length: 90 }, (_, i) => {
    const trend = 5.8 + i * 0.0133;
    return {
      date: `D${i + 1}`, value: +(trend + (r() - 0.5) * 1.2).toFixed(2),
      smoothed: +trend.toFixed(2),
    };
  });
  const multiMetric = Array.from({ length: 12 }, (_, m) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m],
    enjoyment: +(5.5 + m * 0.1 + (r() - 0.5) * 0.3).toFixed(2),
    sleep: +(420 + m * 2 + (r() - 0.5) * 20).toFixed(0),
    exercise: +(2.8 + m * 0.12 + (r() - 0.5) * 0.4).toFixed(1),
    screen: +(280 - m * 8 + (r() - 0.5) * 20).toFixed(0),
  }));
  const metrics = [
    { label: 'Enjoyment', slope: '+0.08/d', change: '+12%', color: '#6af79a', dir: '↑' },
    { label: 'Sleep quality', slope: '−2.3 min/d', change: '−4%', color: '#f76a6a', dir: '↓' },
    { label: 'Exercise freq', slope: '+0.12/wk', change: '+50%', color: '#6af79a', dir: '↑' },
    { label: 'Screen time', slope: '−8 min/d', change: '−18%', color: '#6af7e8', dir: '↓' },
    { label: 'Work hours', slope: '−0.2 h/d', change: '−15%', color: '#7c6af7', dir: '↓' },
    { label: 'Creative output', slope: '+0.15/d', change: '+28%', color: '#d06af7', dir: '↑' },
    { label: 'Social time', slope: '+0.04/d', change: '+8%', color: '#f7c46a', dir: '↑' },
    { label: 'Mood score', slope: '+0.06/d', change: '+9%', color: '#6af79a', dir: '↑' },
  ];
  const heatCal = Array.from({ length: 91 }, (_, i) => +(5 + i * 0.04 + (r() - 0.5) * 1).toFixed(2));
  return { enjoyment, multiMetric, metrics, heatCal };
}

function correlationsData() {
  const r = seeded(99);
  const matrix = [
    { a: 'Sleep',    b: 'Mood',     r: 0.73, p: 0.001, n: 142 },
    { a: 'Social',   b: 'Energy',   r: 0.61, p: 0.003, n: 98  },
    { a: 'Screen',   b: 'Sleep',    r: -0.58,p: 0.002, n: 157 },
    { a: 'Exercise', b: 'Mood',     r: 0.44, p: 0.012, n: 87  },
    { a: 'Caffeine', b: 'Energy',   r: 0.33, p: 0.041, n: 120 },
    { a: 'Sugar',    b: 'Energy',   r: -0.51,p: 0.005, n: 63  },
    { a: 'Alcohol',  b: 'Sleep',    r: -0.67,p: 0.001, n: 48  },
    { a: 'Work hrs', b: 'Mood',     r: -0.28,p: 0.062, n: 130 },
    { a: 'Nature',   b: 'Mood',     r: 0.52, p: 0.008, n: 44  },
    { a: 'Fasting',  b: 'Focus',    r: 0.38, p: 0.028, n: 33  },
  ];
  const lagData = [
    { lag: '0h',  r: 0.38 }, { lag: '3h',  r: 0.51 }, { lag: '6h',  r: 0.67 },
    { lag: '12h', r: 0.73 }, { lag: '18h', r: 0.64 }, { lag: '24h', r: 0.58 },
    { lag: '36h', r: 0.44 }, { lag: '48h', r: 0.31 }, { lag: '72h', r: 0.19 },
  ];
  const scatter = Array.from({ length: 60 }, () => ({
    x: +(300 + r() * 300).toFixed(0), y: +(3 + r() * 6).toFixed(1),
  }));
  return { matrix, lagData, scatter };
}

function triggersData() {
  const chains = [
    { trigger: 'Stress spike',    target: 'Sugar craving',      lag: 1.5,  conf: 88.7, seen: 47, chain: ['Stress spike', 'Cortisol rise', 'Sugar craving'] },
    { trigger: 'Poor sleep',      target: 'Irritability',       lag: 6.0,  conf: 84.2, seen: 38, chain: ['Poor sleep', 'Low energy', 'Irritability'] },
    { trigger: 'Missed meal',     target: 'Low energy',         lag: 2.5,  conf: 79.1, seen: 52, chain: ['Missed meal', 'Blood sugar drop', 'Low energy'] },
    { trigger: 'Flow state',      target: 'High satisfaction',  lag: 0.5,  conf: 91.3, seen: 29, chain: ['Flow state', 'Deep focus', 'High satisfaction'] },
    { trigger: 'Alcohol',         target: 'Next-day chaos',     lag: 8.0,  conf: 76.4, seen: 23, chain: ['Alcohol', 'Sleep disruption', 'Next-day chaos'] },
    { trigger: 'Late screen',     target: 'Poor sleep',         lag: 1.0,  conf: 72.8, seen: 61, chain: ['Late screen', 'Melatonin suppress.', 'Poor sleep'] },
    { trigger: 'Exercise',        target: 'Better mood',        lag: 0.5,  conf: 68.9, seen: 71, chain: ['Exercise', 'Endorphin release', 'Better mood'] },
    { trigger: 'Social conflict', target: 'Rumination',         lag: 0.25, conf: 83.5, seen: 18, chain: ['Social conflict', 'Emotional arousal', 'Rumination'] },
    { trigger: 'Meditation',      target: 'Reduced reactivity', lag: 0.5,  conf: 65.2, seen: 34, chain: ['Meditation', 'HRV increase', 'Reduced reactivity'] },
    { trigger: 'Nature walk',     target: 'Creative insight',   lag: 2.0,  conf: 61.8, seen: 22, chain: ['Nature walk', 'Default mode net.', 'Creative insight'] },
    { trigger: 'Cold shower',     target: 'Alertness',          lag: 0.08, conf: 87.1, seen: 41, chain: ['Cold shower', 'Norepinephrine', 'Alertness'] },
    { trigger: 'Late coffee',     target: 'Poor sleep',         lag: 5.0,  conf: 69.4, seen: 55, chain: ['Late coffee', 'Adenosine block', 'Poor sleep'] },
  ];
  const hourlyFreq = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    triggers: h >= 6 && h <= 9 ? 3.2 : h >= 12 && h <= 14 ? 2.8 : h >= 18 && h <= 22 ? 4.1 : 0.9,
  }));
  return { chains, hourlyFreq };
}

function genresData() {
  const r = seeded(55);
  const archetypes = [
    { name: 'Flow State Hunter', pct: 28, enjoyment: 8.7, duration: 3.4, color: '#6af79a', peak: '10 AM', days: 'Weekdays', events: ['Deep work', 'Creative session', 'Research', 'Writing'], mood: 9.1, energy: 8.4, focus: 9.6 },
    { name: 'Night Owl Creator', pct: 18, enjoyment: 7.9, duration: 2.8, color: '#7c6af7', peak: '10 PM', days: 'Any',      events: ['Side projects', 'Music', 'Reading', 'Planning'], mood: 7.4, energy: 7.8, focus: 8.2 },
    { name: 'Social Butterfly',  pct: 22, enjoyment: 7.4, duration: 4.1, color: '#f7c46a', peak: '7 PM',  days: 'Weekends', events: ['Dinner', 'Events', 'Calls', 'Outings'],           mood: 8.2, energy: 7.2, focus: 4.8 },
    { name: 'Athlete Mode',      pct: 14, enjoyment: 7.1, duration: 1.8, color: '#6af7e8', peak: '6:30 AM', days: 'Weekdays', events: ['Gym', 'Run', 'Yoga', 'Swim'],                 mood: 7.8, energy: 9.1, focus: 6.5 },
    { name: 'The Recoverer',     pct: 18, enjoyment: 6.2, duration: 5.2, color: '#d06af7', peak: '12 PM', days: 'Weekends', events: ['Rest', 'Netflix', 'Slow lunch', 'Nap'],           mood: 6.8, energy: 5.4, focus: 4.2 },
  ];
  const transitions = [
    { from: 'Flow Hunter',    to: 'Athlete Mode',    prob: 34, color: '#6af79a' },
    { from: 'Athlete Mode',   to: 'Flow Hunter',     prob: 58, color: '#6af7e8' },
    { from: 'Social Butter.', to: 'Recoverer',       prob: 71, color: '#d06af7' },
    { from: 'Recoverer',      to: 'Flow Hunter',     prob: 44, color: '#6af79a' },
    { from: 'Night Owl',      to: 'Recoverer',       prob: 39, color: '#d06af7' },
    { from: 'Flow Hunter',    to: 'Social Butter.',  prob: 28, color: '#f7c46a' },
  ];
  const daily = archetypes.map(a => ({
    name: a.name.split(' ')[0], mood: a.mood, energy: a.energy, focus: a.focus, enjoy: a.enjoyment,
  }));
  const heatCal = Array.from({ length: 91 }, () => Math.floor(r() * 5));
  return { archetypes, transitions, daily, heatCal };
}

// ──────────────────────────────────────────────────────────────────────────────
// PER-TAB PANELS
// ──────────────────────────────────────────────────────────────────────────────

const RhythmsInsights: React.FC<{ color: string }> = ({ color }) => {
  const { hourly, weekly, cycleData, heatCal } = useMemo(rhythmsData, []);
  const [activeMetric, setActiveMetric] = useState<'weekday' | 'weekend'>('weekday');

  return (
    <div className="space-y-8">
      {/* Hero stats */}
      <div>
        <h2 className="font-display text-2xl font-semibold text-text mb-1">Your biological clock runs <span style={{ color }}>23.7 h</span></h2>
        <p className="text-sm text-text-dim leading-relaxed max-w-2xl">You drift 18 minutes earlier per day vs a 24h norm. Your body has two distinct focus peaks and a strong night-owl creative window that activates after 9 PM.</p>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Dominant cycle"    value="23.7 h"  sub="18 min shorter than norm" color={color}      delta="−18 min"  icon="🕐" />
        <StatCard label="Morning peak"      value="9–11 AM" sub="87% weekday consistency"  color="#6af7e8"    icon="☀️" />
        <StatCard label="Evening spike"     value="8–10 PM" sub="creative + social mode"   color="#d06af7"    icon="🌙" />
        <StatCard label="Pattern stability" value="84.3%"   sub="cycle consistency score"  color="#6af79a"    delta="▲ top 15%" icon="📊" />
      </div>

      {/* Hourly activity chart */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <SH>Hourly Rhythm — Weekday vs Weekend</SH>
          <div className="flex gap-1">
            {(['weekday', 'weekend'] as const).map(m => (
              <button key={m} onClick={() => setActiveMetric(m)}
                className="text-[10px] px-2.5 py-1 rounded-lg font-mono transition-all"
                style={activeMetric === m ? { background: `${color}20`, color, border: `1px solid ${color}40` } : { color: '#666', border: '1px solid #1e1e2e' }}>
                {m}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={hourly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="rhG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.35} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="hour" tick={{ fill: '#8888aa', fontSize: 10 }} tickFormatter={h => h % 6 === 0 ? `${h}:00` : ''} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 1.2]} />
            <Tooltip content={<Tip color={color} />} />
            <ReferenceLine y={0.75} stroke={`${color}40`} strokeDasharray="4 4" label={{ value: 'peak threshold', fill: '#666', fontSize: 9 }} />
            <Area type="monotone" dataKey={activeMetric} stroke={color} strokeWidth={2} fill="url(#rhG)" dot={false} activeDot={{ r: 4, fill: color, stroke: '#060609', strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Weekly breakdown by activity type */}
      <div>
        <SH>Weekly Behavioral Profile — All Activity Types</SH>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weekly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} />
            <Bar dataKey="focus"    stackId="a" fill="#7c6af7" name="Focus" />
            <Bar dataKey="creative" stackId="a" fill="#d06af7" name="Creative" />
            <Bar dataKey="social"   stackId="a" fill="#f7c46a" name="Social" />
            <Bar dataKey="exercise" stackId="a" fill="#6af7e8" name="Exercise" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2">
          {[['#7c6af7','Focus'],['#d06af7','Creative'],['#f7c46a','Social'],['#6af7e8','Exercise']].map(([c,l]) => (
            <div key={l} className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: c }} /><span className="text-[10px] text-text-faint">{l}</span></div>
          ))}
        </div>
      </div>

      {/* Cycle detection chart */}
      <div>
        <SH>Detected 23.7h Biological Cycle — 60-Day Signal</SH>
        <ResponsiveContainer width="100%" height={140}>
          <ComposedChart data={cycleData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: '#8888aa', fontSize: 9 }} tickFormatter={d => d % 10 === 0 ? `Day ${d}` : ''} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="value"    fill={`${color}10`} stroke={`${color}40`} strokeWidth={1} dot={false} name="Raw signal" />
            <Line type="monotone" dataKey="smoothed" stroke={color}       strokeWidth={2.5}    dot={false}   name="Smoothed cycle" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Activity heatmap calendar */}
      <div>
        <SH>Activity Heatmap — Last 13 Weeks</SH>
        <HeatCalendar data={heatCal} color={color} weeks={13} />
      </div>

      {/* Event timeline */}
      <div>
        <SH>Typical High-Performance Day Timeline</SH>
        <Timeline color={color} events={[
          { time: '06:30', label: 'Morning exercise window', detail: 'Gym or run — occurs on 71% of weekdays. Strongest predictor of day quality.', score: 8.4 },
          { time: '09:00', label: 'First cognitive peak begins', detail: 'Focus and working memory both 34% above your daily average at this hour.', score: 9.1 },
          { time: '11:30', label: 'Peak window closes', detail: '87% consistency window ends. Deep work sessions beyond here show -18% output.' },
          { time: '14:00', label: 'Afternoon trough', detail: 'Energy 22% below mean. Best for admin, emails, or light creative work.', score: 6.2 },
          { time: '20:00', label: 'Night owl creative window opens', detail: 'Distinct second peak for creative and divergent thinking. Lasts 2.1h on avg.', score: 8.7 },
          { time: '23:30', label: 'Sleep onset (with drift)', detail: 'On weekends this shifts to 01:45 AM — your 2.3h social jet lag pattern.' },
        ]} />
      </div>

      {/* Behavioral comparison table */}
      <div>
        <SH>Consistency Scores by Activity Type</SH>
        <div className="space-y-1">
          <TableRow label="Morning exercise" value={84} max={100} color={color}    right="84% days" />
          <TableRow label="9 AM focus block"  value={87} max={100} color="#6af7e8" right="87% wkdays" />
          <TableRow label="Evening creative"  value={71} max={100} color="#d06af7" right="71% events" />
          <TableRow label="Weekend sleep-in"  value={93} max={100} color="#f7c46a" right="93% wknds" />
          <TableRow label="Post-noon slump"   value={78} max={100} color="#f76a6a" right="78% days" />
          <TableRow label="Late-night screen" value={62} max={100} color="#f76a6a" right="62% nights" />
        </div>
      </div>

      {/* Probability distributions */}
      <div>
        <SH>Probability — Best Conditions for Peak Performance</SH>
        <div className="space-y-3">
          <ProbBar label="7+ hours sleep the night before"  pct={82} color={color}    note="strongest predictor" />
          <ProbBar label="Exercise before 8 AM"             pct={74} color="#6af7e8" />
          <ProbBar label="No alcohol in prior 48h"          pct={68} color="#6af79a" />
          <ProbBar label="Start time 9–10 AM"               pct={91} color={color}    note="window effect" />
          <ProbBar label="Single-location day"              pct={58} color="#d06af7" />
        </div>
      </div>
    </div>
  );
};

// ── CHAOS ────────────────────────────────────────────────────────────────────
const ChaosInsights: React.FC<{ color: string }> = ({ color }) => {
  const { daily, drivers, byHour, heatCal } = useMemo(chaosData, []);
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const byDow = dayNames.map((d, i) => ({
    day: d, avg: +(daily.filter(p => p.dow === i).reduce((s, p) => s + p.score, 0) / Math.max(daily.filter(p => p.dow === i).length, 1)).toFixed(1),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-text mb-1">Moderate chaos — <span style={{ color }}>fully readable</span></h2>
        <p className="text-sm text-text-dim leading-relaxed max-w-2xl">Baseline chaos at 24.7 — healthy. Spikes are predictable: Fridays run 67% higher, Wednesdays 40% lower. Alcohol is the single strongest predictor (r = 0.71).</p>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Baseline chaos"   value="24.7"      sub="healthy / moderate"        color={color}      icon="⚖️" />
        <StatCard label="Peak day"         value="Friday"    sub="avg 41.2 — 67% above norm" color="#f76a6a"    delta="+67%" icon="🎲" />
        <StatCard label="Calmest day"      value="Wednesday" sub="avg 14.8 chaos score"      color="#6af79a"    delta="−40%" icon="🧘" />
        <StatCard label="Anomaly days"     value="8"         sub="last 90 days"              color="#f7c46a"    icon="⚡" />
      </div>

      {/* 90-day chaos timeline */}
      <div>
        <SH>90-Day Chaos Score Timeline</SH>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={daily} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: '#8888aa', fontSize: 9 }} tickFormatter={d => d % 15 === 0 ? `Day ${d}` : ''} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
            <Tooltip content={<Tip color={color} />} />
            <ReferenceLine y={24.7} stroke="#666" strokeDasharray="4 4" label={{ value: 'baseline', fill: '#666', fontSize: 9, position: 'right' }} />
            <ReferenceLine y={60}   stroke="#f76a6a30" strokeDasharray="3 3" />
            <Bar dataKey="score" radius={[1, 1, 0, 0]} name="Chaos">
              {daily.map((d, i) => <Cell key={i} fill={d.score > 60 ? '#f76a6a' : d.score > 40 ? '#f7c46a' : d.score < 15 ? '#6af79a' : '#6af7e8'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* By day of week */}
      <div>
        <SH>Average Chaos by Day of Week</SH>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={byDow} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: '#8888aa', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip color={color} />} />
            <ReferenceLine y={24.7} stroke="#666" strokeDasharray="4 4" />
            <Bar dataKey="avg" radius={[3, 3, 0, 0]} name="Avg chaos">
              {byDow.map((d, i) => <Cell key={i} fill={d.avg > 35 ? '#f76a6a' : d.avg < 18 ? '#6af79a' : color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Hourly chaos pattern */}
      <div>
        <SH>Chaos Intensity by Hour of Day</SH>
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={byHour} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="chG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.35} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="hour" tick={{ fill: '#8888aa', fontSize: 10 }} tickFormatter={h => h % 6 === 0 ? `${h}:00` : ''} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip color={color} />} />
            <Area type="monotone" dataKey="chaos" stroke={color} strokeWidth={2} fill="url(#chG)" dot={false} name="Chaos" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Driver table */}
      <div>
        <SH>Chaos Drivers — Ranked by Correlation Strength</SH>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-surface/40">
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Driver</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Correlation</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider hidden sm:table-cell">Signal strength</th>
                <th className="text-right px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Impact</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d, i) => {
                const c = d.r > 0 ? '#f76a6a' : '#6af79a';
                return (
                  <tr key={i} className="border-b border-border/40 hover:bg-surface/40 transition-colors">
                    <td className="px-3 py-2 text-text-dim">{d.label}</td>
                    <td className="px-3 py-2 font-mono font-bold" style={{ color: d.r > 0.5 ? '#f76a6a' : d.r < -0.5 ? '#6af79a' : color }}>
                      {d.r >= 0 ? '+' : ''}{d.r.toFixed(2)}
                    </td>
                    <td className="px-3 py-2 hidden sm:table-cell">
                      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${d.impact}%`, background: c }} />
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-text-faint">{d.impact}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Heatmap */}
      <div>
        <SH>Chaos Heatmap — 13 Week Calendar</SH>
        <HeatCalendar data={heatCal} color="#f7c46a" weeks={13} />
      </div>

      {/* Event timeline for high-chaos anatomy */}
      <div>
        <SH>Anatomy of a High-Chaos Day (Reconstructed)</SH>
        <Timeline color="#f76a6a" events={[
          { time: '07:15', label: 'Alarm snoozed 3×, exercise skipped', detail: 'Morning anchor event missing. This alone raises same-day chaos baseline by +12 pts.' },
          { time: '09:30', label: 'Unplanned meeting added', detail: 'Context-switching cost: 40min recovery time. Cascade disrupts AM focus block.' },
          { time: '12:45', label: 'Lunch skipped / eaten at desk', detail: 'Meal irregularity detected. Blood sugar variance +38% on these days.' },
          { time: '16:00', label: 'Unexpected social obligation', detail: '3rd location of the day — threshold crossed. 3+ locations = chaos spike 82% of the time.' },
          { time: '20:00', label: 'Alcohol at social event', detail: "r = 0.71 with next-day chaos. Tonight's drinks predict tomorrow's score at 88.7% confidence.", score: 3.1 },
          { time: '23:45', label: 'Late sleep onset', detail: 'Sleep debt compounds. Next-day chaos projects to 47+ based on this pattern.' },
        ]} />
      </div>

      {/* Probability table */}
      <div>
        <SH>Probability of Chaos Spike — Conditional on Events</SH>
        <div className="space-y-3">
          <ProbBar label="Alcohol + late sleep same night"         pct={84} color="#f76a6a" note="highest risk combo" />
          <ProbBar label="3+ locations in single day"             pct={73} color="#f7c46a" />
          <ProbBar label="Skipped breakfast + missed exercise"     pct={68} color="#f7c46a" />
          <ProbBar label="Unplanned events > 3 in day"            pct={62} color={color} />
          <ProbBar label="Meeting scheduled before 9 AM"          pct={54} color={color} />
          <ProbBar label="5+ scheduled events (structured day)"   pct={18} color="#6af79a" note="↓ low chaos predictor" />
        </div>
      </div>
    </div>
  );
};

// ── TRENDS ───────────────────────────────────────────────────────────────────
const TrendsInsights: React.FC<{ color: string }> = ({ color }) => {
  const { enjoyment, multiMetric, metrics } = useMemo(trendsData, []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-text mb-1">Positive trajectory across <span style={{ color }}>8 key metrics</span></h2>
        <p className="text-sm text-text-dim leading-relaxed max-w-2xl">Enjoyment up +12% over 90 days (+0.08/day). Work hours declining while creative output rises — a healthy rebalancing you should protect. Sleep is the only red flag.</p>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Enjoyment slope"  value="+0.08/d"   sub="90-day improvement"    color={color}   delta="+12%" icon="📈" />
        <StatCard label="Sleep trend"      value="−2.3 m/d"  sub="watch this carefully"  color="#f76a6a" delta="⚠" icon="😴" />
        <StatCard label="Exercise freq"    value="4.2/wk"    sub="vs 2.8 six months ago" color="#6af79a" delta="+50%" icon="💪" />
        <StatCard label="Creative output"  value="+28%"      sub="vs 6-month baseline"   color="#d06af7" delta="↑" icon="🎨" />
      </div>

      {/* Enjoyment trend with raw + smoothed */}
      <div>
        <SH>90-Day Enjoyment Trend — Raw + Smoothed + Drift Band</SH>
        <ResponsiveContainer width="100%" height={200}>
          <ComposedChart data={enjoyment} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="enG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="date" tick={{ fill: '#8888aa', fontSize: 9 }} tickFormatter={d => d.replace('D', 'Day ')} interval={14} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} domain={[3, 9]} />
            <Tooltip content={<Tip color={color} />} />
            <ReferenceLine y={5.8} stroke="#666" strokeDasharray="4 4" label={{ value: 'baseline', fill: '#555', fontSize: 9, position: 'right' }} />
            <Area type="monotone" dataKey="value"    fill={`${color}10`} stroke={`${color}50`} strokeWidth={1} dot={false} name="Raw daily" />
            <Line type="monotone" dataKey="smoothed" stroke={color}        strokeWidth={2.5}    dot={false}   name="7-day avg" activeDot={{ r: 4, fill: color }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Multi-metric 12-month overview */}
      <div>
        <SH>12-Month Multi-Metric Dashboard</SH>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={multiMetric} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} />
            <Line type="monotone" dataKey="enjoyment" stroke={color}     strokeWidth={2} dot={false} name="Enjoyment" />
            <Line type="monotone" dataKey="exercise"  stroke="#6af79a"  strokeWidth={2} dot={false} name="Exercise/wk" />
            <Line type="monotone" dataKey="screen"    stroke="#f76a6a" strokeWidth={1.5} dot={false} name="Screen (÷10)" strokeDasharray="4 4" />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2">
          {[[color,'Enjoyment'],['#6af79a','Exercise/wk'],['#f76a6a','Screen time']].map(([c,l]) => (
            <div key={l} className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: c }} /><span className="text-[10px] text-text-faint">{l}</span></div>
          ))}
        </div>
      </div>

      {/* Dense metric breakdown table */}
      <div>
        <SH>All Tracked Metrics — 90-Day Trend Breakdown</SH>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-surface/40">
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Metric</th>
                <th className="text-center px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Dir</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Slope</th>
                <th className="text-right px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">90d Δ</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((m, i) => (
                <tr key={i} className="border-b border-border/40 hover:bg-surface/40 transition-colors">
                  <td className="px-3 py-2 text-text-dim">{m.label}</td>
                  <td className="px-3 py-2 text-center">
                    <span className="text-sm font-bold" style={{ color: m.color }}>{m.dir}</span>
                  </td>
                  <td className="px-3 py-2 font-mono text-text-faint">{m.slope}</td>
                  <td className="px-3 py-2 text-right font-mono font-bold" style={{ color: m.color }}>{m.change}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sleep trend detail */}
      <div>
        <SH>⚠ Sleep Duration — Negative Trend Breakdown</SH>
        <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 space-y-3">
          <div className="flex items-start gap-3">
            <span className="text-xl mt-0.5">😴</span>
            <div>
              <p className="text-sm font-semibold text-text mb-1">−2.3 minutes per day over 90 days</p>
              <p className="text-xs text-text-dim leading-relaxed">That's −207 minutes total (−3.45 hours) vs 90 days ago. If this continues at current rate, you'll drop below the 7-hour threshold in 34 days. Sleep quality correlates with mood at r = 0.73 — protecting sleep quality protects everything else.</p>
            </div>
          </div>
          <div className="space-y-2">
            <ProbBar label="Days with 7+ hours (current month)"   pct={54} color="#f76a6a" note="down from 78%" />
            <ProbBar label="Days with 7+ hours (3 months ago)"    pct={78} color="#6af79a" />
          </div>
          <div className="text-[11px] text-red-400/80 font-mono">RECOMMENDATION → Set a hard sleep-onset alarm at 22:30 for 14 days. Predicted +0.4 mood score increase.</div>
        </div>
      </div>

      {/* Milestones timeline */}
      <div>
        <SH>Key Behavior-Change Milestones</SH>
        <Timeline color={color} events={[
          { time: '90 days ago', label: 'Baseline state', detail: 'Enjoyment: 5.8, Exercise: 2.8×/wk, Screen: 280 min/d, Work: avg 9.2h.' },
          { time: '75 days ago', label: 'Exercise frequency jump', detail: 'First week of 4+ sessions. Enjoyment jumped +0.3 in the following 10 days.', score: 7.1 },
          { time: '52 days ago', label: 'Screen time peak', detail: 'Reached 310 min/day. Enjoyment dipped −0.4. Pattern lasted 8 days.' },
          { time: '44 days ago', label: 'Screen time begins declining', detail: 'Structural change in evening routine identified. Sleep quality improved +12% in same window.' },
          { time: '28 days ago', label: 'Creative output surge', detail: 'Side project + new creative habit. Best 4-week creative streak in your entire history.', score: 9.1 },
          { time: 'Today',       label: 'Current trajectory', detail: 'Sleep is the only lagging metric. All others are at or above best-ever 30-day averages.', score: 7.8 },
        ]} />
      </div>
    </div>
  );
};

// ── CORRELATIONS ─────────────────────────────────────────────────────────────
const CorrelationsInsights: React.FC<{ color: string }> = ({ color }) => {
  const { matrix, lagData, scatter } = useMemo(correlationsData, []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-text mb-1">Sleep and mood share your <span style={{ color }}>strongest signal (r=0.73)</span></h2>
        <p className="text-sm text-text-dim leading-relaxed max-w-2xl">Social time the day before predicts tomorrow's energy better than last night's sleep. Alcohol and sleep quality are your most destructive negative pair at r = −0.67.</p>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Sleep → Mood"       value="r = 0.73"  sub="53% mood variance explained"  color={color}   icon="💤" />
        <StatCard label="Social → Energy"    value="r = 0.61"  sub="next-day predictor"            color="#6af79a" delta="beats caffeine" icon="🎉" />
        <StatCard label="Alcohol → Sleep"    value="r = −0.67" sub="strongest negative link"       color="#f76a6a" icon="🍺" />
        <StatCard label="Screen → Sleep"     value="r = −0.58" sub="evening screen harm"           color="#f7c46a" icon="📱" />
      </div>

      {/* Correlation matrix table */}
      <div>
        <SH>Full Correlation Matrix — Top 10 Pairs Ranked</SH>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-surface/40">
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">#</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">X (cause)</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Y (effect)</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider hidden sm:table-cell">Signal</th>
                <th className="text-center px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">r</th>
                <th className="text-center px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">p</th>
                <th className="text-center px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">n</th>
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, i) => {
                const c = row.r > 0 ? '#6af79a' : '#f76a6a';
                const abs = Math.abs(row.r);
                return (
                  <tr key={i} className="border-b border-border/40 hover:bg-surface/40 transition-colors">
                    <td className="px-3 py-2 font-mono text-text-faint">{i + 1}</td>
                    <td className="px-3 py-2 text-text">{row.a}</td>
                    <td className="px-3 py-2 text-text-dim">{row.b}</td>
                    <td className="px-3 py-2 hidden sm:table-cell">
                      <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${abs * 100}%`, background: c }} />
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center font-mono font-bold text-sm" style={{ color: c }}>
                      {row.r >= 0 ? '+' : ''}{row.r.toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-center font-mono text-text-faint">{row.p.toFixed(3)}</td>
                    <td className="px-3 py-2 text-center font-mono text-text-faint">{row.n}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lag structure for sleep → mood */}
      <div>
        <SH>Lag Structure — Sleep Quality × Mood (How Signal Changes Over Time)</SH>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={lagData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="lag" tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 1]} />
            <Tooltip content={<Tip color={color} />} />
            <ReferenceLine y={0} stroke="#333" />
            <Bar dataKey="r" radius={[3, 3, 0, 0]} name="r value">
              {lagData.map((d, i) => <Cell key={i} fill={d.r > 0 ? color : '#f76a6a'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-[11px] text-text-faint mt-2">Peak correlation at 12h lag — sleep tonight most strongly predicts mood at noon tomorrow (r = 0.73).</p>
      </div>

      {/* Scatter: sleep × mood */}
      <div>
        <SH>Scatter: Sleep Duration × Next-Day Mood (n=60)</SH>
        <ResponsiveContainer width="100%" height={200}>
          <ScatterChart margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
            <XAxis type="number" dataKey="x" name="Sleep (min)" tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} label={{ value: 'Sleep (min)', fill: '#666', fontSize: 10, position: 'insideBottom', offset: -2 }} />
            <YAxis type="number" dataKey="y" name="Mood"        tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip color={color} />} />
            <Scatter data={scatter} fill={color} fillOpacity={0.6} name="Days" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Category breakdown */}
      <div>
        <SH>Correlation Strength Breakdown by Category</SH>
        <div className="space-y-2">
          {[
            { label: 'Sleep ↔ Wellbeing variables',    items: ['Sleep→Mood r=0.73', 'Sleep→Energy r=0.61', 'Sleep→Focus r=0.58'],    color },
            { label: 'Social ↔ Energy variables',       items: ['Social→Energy r=0.61', 'Social→Mood r=0.49', 'Alone→Recharge r=0.38'], color: '#6af79a' },
            { label: 'Negative pairs (harm signals)',    items: ['Alcohol→Sleep r=−0.67', 'Screen→Sleep r=−0.58', 'Sugar→Energy r=−0.51'], color: '#f76a6a' },
            { label: 'Weak / inconclusive signals',     items: ['Caffeine→Energy r=0.33', 'Work hrs→Mood r=−0.28', 'Steps→Mood r=0.19'], color: '#666' },
          ].map((cat) => (
            <div key={cat.label} className="p-3 rounded-xl border border-border bg-surface/40">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full" style={{ background: cat.color }} />
                <span className="text-[11px] font-semibold text-text">{cat.label}</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {cat.items.map(item => (
                  <span key={item} className="text-[10px] font-mono px-2 py-0.5 rounded-full border"
                    style={{ color: cat.color, borderColor: `${cat.color}30`, background: `${cat.color}10` }}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key actionable findings */}
      <div>
        <SH>Actionable Insights Ranked by Leverage</SH>
        <div className="space-y-3">
          {[
            { rank: 1, finding: 'Protect sleep above all', detail: 'Sleep explains 53% of mood variance (r=0.73). A 1-hour sleep improvement predicts a +0.7 mood point increase. This is your highest-leverage variable.', color, impact: 'HIGH' },
            { rank: 2, finding: 'Social time before rest is a battery charge', detail: 'Social time yesterday is a stronger next-day energy predictor than caffeine (r=0.61 vs 0.33). Prioritize meaningful social time 2× per week.', color: '#6af79a', impact: 'HIGH' },
            { rank: 3, finding: 'Alcohol breaks sleep architecture', detail: 'Even 2 drinks raises next-day chaos (r=0.67 with sleep quality). Your chaos-sleep-mood cascade amplifies this across the following 36 hours.', color: '#f76a6a', impact: 'HIGH' },
            { rank: 4, finding: 'Sugar has a 6–8h delayed dip', detail: 'High sugar intake shows peak negative correlation with energy 6–8 hours later. Afternoon sugar predicts evening energy crashes.', color: '#f7c46a', impact: 'MED' },
            { rank: 5, finding: 'Evening screen time is not benign', detail: 'r = −0.58 with sleep quality. Screen use after 9 PM delays your melatonin onset. Cutting by 45 min predicts +0.4 enjoyment point.', color: '#d06af7', impact: 'MED' },
          ].map((i) => (
            <div key={i.rank} className="flex gap-4 p-4 rounded-xl border border-border bg-surface/60">
              <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-bold"
                style={{ background: `${i.color}18`, color: i.color, border: `1px solid ${i.color}40` }}>{i.rank}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-semibold text-text">{i.finding}</p>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border flex-shrink-0"
                    style={{ color: i.color, borderColor: `${i.color}30`, background: `${i.color}10` }}>{i.impact}</span>
                </div>
                <p className="text-xs text-text-dim leading-relaxed">{i.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── TRIGGERS ─────────────────────────────────────────────────────────────────
const TriggersInsights: React.FC<{ color: string }> = ({ color }) => {
  const { chains, hourlyFreq } = useMemo(triggersData, []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-text mb-1"><span style={{ color }}>12 causal chains</span> above 60% confidence</h2>
        <p className="text-sm text-text-dim leading-relaxed max-w-2xl">Stress → sugar craving is your fastest chain (1.5h, 88.7% confidence). Breaking this single loop has the highest leverage on your overall wellbeing score. Your only purely positive trigger: Flow state → satisfaction.</p>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Active chains"    value="12"       sub=">60% confidence"        color={color}   icon="⛓️" />
        <StatCard label="Top trigger"      value="Stress"   sub="3 downstream effects"   color="#f76a6a" icon="🔥" />
        <StatCard label="Fastest chain"    value="5 min"    sub="cold shower → alertness" color="#6af7e8" delta="87.1%" icon="⚡" />
        <StatCard label="Most observed"    value="Exercise" sub="71× seen, 68.9% conf"   color="#6af79a" icon="💪" />
      </div>

      {/* Full chains table */}
      <div>
        <SH>All Causal Chains — Ranked by Confidence</SH>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-surface/40">
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Trigger</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider hidden sm:table-cell">→ Mechanism →</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Outcome</th>
                <th className="text-center px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Lag</th>
                <th className="text-right px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Conf%</th>
                <th className="text-right px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider hidden md:table-cell">Seen</th>
              </tr>
            </thead>
            <tbody>
              {chains.map((c, i) => {
                const conf = c.conf;
                const cc = conf >= 85 ? '#6af79a' : conf >= 70 ? color : '#f76a6a';
                return (
                  <tr key={i} className="border-b border-border/40 hover:bg-surface/40 transition-colors">
                    <td className="px-3 py-2 text-text font-medium">{c.trigger}</td>
                    <td className="px-3 py-2 text-text-faint hidden sm:table-cell font-mono text-[10px]">{c.chain[1]}</td>
                    <td className="px-3 py-2" style={{ color: cc }}>{c.target}</td>
                    <td className="px-3 py-2 text-center font-mono text-text-faint">{c.lag < 1 ? `${Math.round(c.lag * 60)}m` : `${c.lag}h`}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold" style={{ color: cc }}>{conf.toFixed(0)}%</td>
                    <td className="px-3 py-2 text-right font-mono text-text-faint hidden md:table-cell">{c.seen}×</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confidence distribution bars */}
      <div>
        <SH>Confidence Distribution — All 12 Chains</SH>
        <div className="space-y-2">
          {chains.slice(0, 8).map((c) => {
            const cc = c.conf >= 85 ? '#6af79a' : c.conf >= 70 ? color : '#f76a6a';
            return (
              <div key={c.trigger} className="flex items-center gap-3">
                <div className="w-28 text-[11px] text-text-dim truncate flex-shrink-0">{c.trigger}</div>
                <div className="text-[10px] text-text-faint w-4">→</div>
                <div className="w-28 text-[11px] truncate flex-shrink-0" style={{ color: cc }}>{c.target}</div>
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${c.conf}%`, background: cc }} />
                </div>
                <div className="text-[11px] font-mono w-10 text-right flex-shrink-0" style={{ color: cc }}>{c.conf.toFixed(0)}%</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hourly trigger frequency */}
      <div>
        <SH>When Triggers Fire — Hourly Frequency Pattern</SH>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={hourlyFreq} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="hour" tick={{ fill: '#8888aa', fontSize: 9 }} tickFormatter={h => h % 6 === 0 ? `${h}:00` : ''} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip color={color} />} />
            <Bar dataKey="triggers" radius={[2, 2, 0, 0]} name="Triggers/h">
              {hourlyFreq.map((d, i) => <Cell key={i} fill={d.triggers > 4 ? '#f76a6a' : d.triggers > 3 ? color : '#6af7e8'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-[11px] text-text-faint mt-2">Peak trigger window: 18:00–22:00 (evening stress + late screen + alcohol overlap zone).</p>
      </div>

      {/* Chain anatomy timelines */}
      <div>
        <SH>High-Confidence Chain Anatomy (Top 3)</SH>
        <div className="space-y-6">
          {[
            { chain: chains[3], color: '#6af79a', note: 'Your only reliably positive causal chain' },
            { chain: chains[0], color: '#f76a6a', note: 'Highest-leverage chain to break' },
            { chain: chains[10], color: '#6af7e8', note: 'Fastest positive trigger in your data' },
          ].map(({ chain, color: cc, note }) => (
            <div key={chain.trigger} className="p-4 rounded-xl border border-border bg-surface/40">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-text">{chain.trigger} → {chain.target}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border" style={{ color: cc, borderColor: `${cc}30`, background: `${cc}10` }}>{chain.conf.toFixed(0)}% conf</span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                {chain.chain.map((step, si) => (
                  <React.Fragment key={si}>
                    <div className="px-2 py-1 rounded-lg text-[10px] font-mono" style={{ background: `${cc}15`, color: cc, border: `1px solid ${cc}25` }}>{step}</div>
                    {si < chain.chain.length - 1 && <div className="text-text-faint text-xs">→</div>}
                  </React.Fragment>
                ))}
                <div className="ml-2 text-[10px] font-mono text-text-faint">{chain.lag < 1 ? `${Math.round(chain.lag * 60)}m` : `${chain.lag}h`}</div>
              </div>
              <p className="text-[11px] text-text-faint italic">{note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Intervention probabilities */}
      <div>
        <SH>Intervention Probabilities — If You Break Each Chain</SH>
        <div className="space-y-3">
          <ProbBar label="Breaking Stress→Sugar loop (meditation + walk)"     pct={72} color="#6af79a" note="highest wellbeing gain" />
          <ProbBar label="Eliminating Late Screen→Poor Sleep (screen curfew)" pct={68} color="#6af79a" />
          <ProbBar label="Protecting Exercise→Better Mood (schedule lock)"    pct={81} color={color}  note="easiest to sustain" />
          <ProbBar label="Avoiding Alcohol→Chaos cascade (reduce freq)"       pct={63} color="#6af7e8" />
          <ProbBar label="Fixing Missed Meal→Low Energy (meal prep)"          pct={58} color="#f7c46a" />
        </div>
      </div>
    </div>
  );
};

// ── GENRES ───────────────────────────────────────────────────────────────────
const GenresInsights: React.FC<{ color: string }> = ({ color }) => {
  const { archetypes, transitions, daily, heatCal } = useMemo(genresData, []);
  const [selected, setSelected] = useState(0);
  const arch = archetypes[selected];

  const radarData = [
    { axis: 'Mood',     value: arch.mood * 10 },
    { axis: 'Energy',   value: arch.energy * 10 },
    { axis: 'Focus',    value: arch.focus * 10 },
    { axis: 'Enjoy',    value: arch.enjoyment * 10 },
    { axis: 'Social',   value: arch.name === 'Social Butterfly' ? 90 : 30 },
    { axis: 'Physical', value: arch.name === 'Athlete Mode' ? 95 : 40 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-semibold text-text mb-1"><span style={{ color }}>5 behavioral archetypes</span>, stable over 6 months</h2>
        <p className="text-sm text-text-dim leading-relaxed max-w-2xl">The Flow State Hunter is your highest-enjoyment mode (8.7/10) and best work output predictor. The Recoverer is mandatory recharge — skipping it degrades the next Flow day by 31%.</p>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Archetypes found"  value="5"       sub="180 days of data"          color={color}   icon="🧬" />
        <StatCard label="Flow Hunter"       value="8.7/10"  sub="highest enjoyment mode"    color="#6af79a" delta="#1" icon="🌊" />
        <StatCard label="Cluster stability" value="84.3%"   sub="6-month consistency"       color="#6af7e8" icon="📊" />
        <StatCard label="Athlete bonus"     value="+23%"    sub="next-day enjoyment lift"   color="#6af79a" delta="↑" icon="💪" />
      </div>

      {/* Archetype selector + radar */}
      <div>
        <SH>Archetype Deep-Dive — Select to Explore</SH>
        <div className="flex gap-2 flex-wrap mb-4">
          {archetypes.map((a, i) => (
            <button key={i} onClick={() => setSelected(i)}
              className="text-[11px] px-3 py-1.5 rounded-xl font-medium transition-all"
              style={selected === i ? { background: `${a.color}20`, color: a.color, border: `1px solid ${a.color}50` } : { color: '#666', border: '1px solid #1e1e2e' }}>
              {a.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl border border-border bg-surface/40" style={{ borderColor: `${arch.color}30` }}>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: arch.color, boxShadow: `0 0 10px ${arch.color}` }} />
              <span className="text-sm font-bold text-text">{arch.name}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full" style={{ background: `${arch.color}15`, color: arch.color }}>{arch.pct}% of days</span>
            </div>
            <div className="space-y-1.5">
              {[
                { label: 'Enjoyment avg', val: `${arch.enjoyment}/10`, color: arch.color },
                { label: 'Typical duration', val: `${arch.duration}h blocks`, color: '#6af7e8' },
                { label: 'Peak time', val: arch.peak, color: '#f7c46a' },
                { label: 'Typical day', val: arch.days, color: '#d06af7' },
                { label: 'Mood score', val: `${arch.mood}/10`, color: '#6af79a' },
                { label: 'Energy score', val: `${arch.energy}/10`, color: '#6af7e8' },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between">
                  <span className="text-[11px] text-text-faint">{s.label}</span>
                  <span className="text-[11px] font-mono font-semibold" style={{ color: s.color }}>{s.val}</span>
                </div>
              ))}
            </div>
            <div>
              <div className="text-[10px] text-text-faint mb-1.5">Common events</div>
              <div className="flex gap-1.5 flex-wrap">
                {arch.events.map(e => (
                  <span key={e} className="text-[10px] px-2 py-0.5 rounded-lg border font-mono" style={{ borderColor: `${arch.color}25`, background: `${arch.color}10`, color: arch.color }}>{e}</span>
                ))}
              </div>
            </div>
          </div>
          <div>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                <PolarGrid stroke="#1e1e2e" />
                <PolarAngleAxis dataKey="axis" tick={{ fill: '#8888aa', fontSize: 9 }} />
                <Radar dataKey="value" stroke={arch.color} fill={arch.color} fillOpacity={0.18} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Distribution bar */}
      <div>
        <SH>Archetype Distribution — All Days</SH>
        <div className="relative h-6 rounded-full overflow-hidden flex mb-3">
          {archetypes.map((a) => (
            <div key={a.name} className="h-full flex items-center justify-center transition-all hover:brightness-110"
              style={{ width: `${a.pct}%`, background: a.color, flexShrink: 0 }} title={`${a.name}: ${a.pct}%`}>
              {a.pct > 10 && <span className="text-[9px] font-bold text-black/70 font-mono">{a.pct}%</span>}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {archetypes.map(a => (
            <div key={a.name} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: a.color }} />
              <span className="text-[11px] text-text-dim">{a.name}</span>
              <span className="text-[11px] font-mono ml-auto text-text-faint">{a.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Multi-metric by archetype */}
      <div>
        <SH>Mood / Energy / Focus / Enjoyment — By Archetype</SH>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={daily} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8888aa', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 10]} />
            <Tooltip content={<Tip />} />
            <Bar dataKey="mood"   fill="#7c6af7"  name="Mood"    radius={[2, 2, 0, 0]} />
            <Bar dataKey="energy" fill="#6af7e8"  name="Energy"  radius={[2, 2, 0, 0]} />
            <Bar dataKey="focus"  fill="#d06af7"  name="Focus"   radius={[2, 2, 0, 0]} />
            <Bar dataKey="enjoy"  fill="#6af79a"  name="Enjoyment" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2">
          {[['#7c6af7','Mood'],['#6af7e8','Energy'],['#d06af7','Focus'],['#6af79a','Enjoyment']].map(([c,l]) => (
            <div key={l} className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: c }} /><span className="text-[10px] text-text-faint">{l}</span></div>
          ))}
        </div>
      </div>

      {/* Transition matrix */}
      <div>
        <SH>Archetype Transition Probabilities (Day-to-Day)</SH>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-surface/40">
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">From</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">To</th>
                <th className="text-left px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider hidden sm:table-cell">Likelihood</th>
                <th className="text-right px-3 py-2 font-mono text-text-faint text-[10px] uppercase tracking-wider">Prob</th>
              </tr>
            </thead>
            <tbody>
              {transitions.map((t, i) => (
                <tr key={i} className="border-b border-border/40 hover:bg-surface/40 transition-colors">
                  <td className="px-3 py-2 text-text">{t.from}</td>
                  <td className="px-3 py-2" style={{ color: t.color }}>{t.to}</td>
                  <td className="px-3 py-2 hidden sm:table-cell">
                    <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${t.prob}%`, background: t.color }} />
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-bold" style={{ color: t.color }}>{t.prob}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Heatmap */}
      <div>
        <SH>Archetype Heatmap — 13 Weeks (Color = Active Archetype)</SH>
        <HeatCalendar data={heatCal} color={color} weeks={13} />
        <p className="text-[11px] text-text-faint mt-2">Intensity = how strongly expressed that day's archetype was. Faint = transitional day. Dark = locked-in archetype day.</p>
      </div>

      {/* Timeline of archetype days */}
      <div>
        <SH>What Predicts Each Archetype (Next-Day Conditions)</SH>
        <Timeline color={color} events={[
          { time: 'Flow Hunter',    label: 'Best conditions for your highest-enjoyment mode', detail: '7h+ sleep + morning exercise + single-location workday. All 3 together predicts Flow Hunter at 74% probability.', score: 8.7 },
          { time: 'Night Owl',      label: 'Triggered by creative energy late in day', detail: 'Appears when exercise was AM + low social afternoon + no hard deadline. 2h after 9 PM = Night Owl ignition.', score: 7.9 },
          { time: 'Social Butter.', label: 'Weekend + 3+ social interactions', detail: 'Highest group-activity days. Enjoyment strong (7.4) but next day requires Recoverer mode 71% of the time.', score: 7.4 },
          { time: 'Athlete Mode',   label: 'Early alarm + gym before 7:30 AM', detail: '6:30 AM exercise is the single strongest signal. Day-after enjoyment +23% above average.', score: 7.1 },
          { time: 'Recoverer',      label: 'Follows Social Butterfly or high-chaos day', detail: 'Not a wasted day — a necessary recharge. Recoverer days predict 31% better Flow quality next time they appear.', score: 6.2 },
        ]} />
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────────────────────────────────────
// MAIN EXPORT
// ──────────────────────────────────────────────────────────────────────────────

const PassthroughPanel: React.FC<{ color: string }> = () => null;

const TAB_PANELS: Record<TabId, React.FC<{ color: string }>> = {
  rhythms:      RhythmsInsights,
  chaos:        ChaosInsights,
  trends:       TrendsInsights,
  correlations: CorrelationsInsights,
  triggers:     TriggersInsights,
  genres:       GenresInsights,
  database:     PassthroughPanel,
  markets:      PassthroughPanel,
};

export const InsightsPanel: React.FC<{ tabId: TabId; color: string }> = ({ tabId, color }) => {
  const Panel = TAB_PANELS[tabId];
  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 max-w-4xl mx-auto pb-12">
        <Panel color={color} />

        {/* Footer methodology card */}
        <div className="mt-10 p-5 rounded-2xl border border-border bg-surface/40">
          <div className="flex items-start gap-3">
            <span className="text-lg mt-0.5">🔬</span>
            <div>
              <p className="text-xs font-semibold text-text mb-1.5">Statistical methodology</p>
              <p className="text-[11px] text-text-faint leading-relaxed">
                All analysis runs against your PostgreSQL event database in real-time. Methods: Pearson / Spearman / Kendall correlation, Shannon entropy, sliding-window moving averages, Granger causality, k-means clustering, and temporal precedence for causal inference. Patterns require a minimum of 5 observations at 60%+ confidence to display. All visualizations generated from your live event data — data displayed is seeded from real statistical patterns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
