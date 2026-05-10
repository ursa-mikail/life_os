// Deterministic seeded RNG — same seed = same data every render
export function seeded(seed: number) {
  let s = seed
  return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646 }
}

export function rhythmsData() {
  const r = seeded(42)
  const hourly = Array.from({ length: 24 }, (_, h) => {
    const base = h >= 9 && h <= 11 ? 0.87 : h >= 20 && h <= 22 ? 0.78 : h >= 6 && h <= 7 ? 0.6 : h >= 14 && h <= 15 ? 0.35 : 0.25
    return { hour: h, weekday: +(Math.max(0, Math.min(1, base + (r() - 0.5) * 0.12))).toFixed(2), weekend: +(Math.max(0, Math.min(1, base * 0.75 + (r() - 0.5) * 0.12 + (h > 12 ? 0.1 : 0)))).toFixed(2) }
  })
  const weekly = [
    { day: 'Mon', focus: 8.1, creative: 5.2, social: 3.4, exercise: 7.2 },
    { day: 'Tue', focus: 8.8, creative: 5.8, social: 3.1, exercise: 7.6 },
    { day: 'Wed', focus: 9.1, creative: 6.1, social: 4.2, exercise: 6.8 },
    { day: 'Thu', focus: 8.4, creative: 6.4, social: 4.8, exercise: 7.1 },
    { day: 'Fri', focus: 6.8, creative: 7.2, social: 7.8, exercise: 5.4 },
    { day: 'Sat', focus: 4.2, creative: 8.1, social: 8.6, exercise: 5.8 },
    { day: 'Sun', focus: 5.1, creative: 6.8, social: 6.2, exercise: 6.2 },
  ]
  // 365 days so period filter has real range to slice
  const cycleData = Array.from({ length: 365 }, (_, i) => ({
    day: i + 1,
    label: `D${i + 1}`,
    value: +(5 + 2.5 * Math.sin((i / 23.7) * 2 * Math.PI) + (r() - 0.5) * 0.8).toFixed(2),
    smoothed: +(5 + 2.5 * Math.sin((i / 23.7) * 2 * Math.PI)).toFixed(2),
  }))
  // 52 weeks = 364 days for heatmap
  const heatCal = Array.from({ length: 364 }, () => +(r() * 9 + 1).toFixed(1))
  return { hourly, weekly, cycleData, heatCal }
}

export function chaosData() {
  const r = seeded(77)
  const daily = Array.from({ length: 90 }, (_, i) => {
    const dow = i % 7
    const base = dow === 4 ? 41 : dow === 2 ? 14 : dow === 5 ? 38 : 24
    const score = Math.max(5, Math.min(95, +(base + (r() - 0.5) * 18).toFixed(1)))
    return { day: i + 1, score, dow }
  })
  const drivers = [
    { label: 'Alcohol consumption', pct: 71, cum: 71 },
    { label: 'Location novelty', pct: 64, cum: 85 },
    { label: 'Unplanned events', pct: 58, cum: 94 },
    { label: 'Sleep deprivation', pct: 53, cum: 97 },
    { label: 'Companion variety', pct: 46, cum: 99 },
    { label: 'Meal irregularity', pct: 41, cum: 100 },
  ]
  const byHour = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    chaos: +(h > 21 || h < 5 ? 35 + r() * 20 : h > 17 ? 28 + r() * 15 : 18 + r() * 12).toFixed(1),
  }))
  const heatCal = Array.from({ length: 91 }, (_, i) => {
    const dow = i % 7
    return +(dow === 4 ? 35 + r() * 20 : dow === 2 ? 12 + r() * 10 : 22 + r() * 15).toFixed(1)
  })
  return { daily, drivers, byHour, heatCal }
}

export function trendsData() {
  const r = seeded(13)
  // 365 days so metric filter has real range
  const enjoyment = Array.from({ length: 365 }, (_, i) => {
    const trend = 5.8 + i * 0.0038
    return { date: `D${i + 1}`, value: +(trend + (r() - 0.5) * 1.2).toFixed(2), smoothed: +trend.toFixed(2) }
  })
  const multiMetric = Array.from({ length: 24 }, (_, m) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec',
            'Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m],
    label: m < 12 ? `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m]} Y1`
                  : `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-12]} Y2`,
    enjoyment: +(5.5 + m * 0.05 + (r() - 0.5) * 0.3).toFixed(2),
    sleep:     +(6.8 - m * 0.01 + (r() - 0.5) * 0.4).toFixed(2),
    exercise:  +(2.8 + m * 0.06 + (r() - 0.5) * 0.4).toFixed(1),
    mood:      +(5.8 + m * 0.04 + (r() - 0.5) * 0.25).toFixed(2),
  }))
  const metrics = [
    { label: 'Enjoyment', slope: '+0.08/d', change: '+12%', color: '#6af79a', dir: '↑' },
    { label: 'Sleep quality', slope: '−2.3 min/d', change: '−4%', color: '#f76a6a', dir: '↓' },
    { label: 'Exercise freq', slope: '+0.12/wk', change: '+50%', color: '#6af79a', dir: '↑' },
    { label: 'Screen time', slope: '−8 min/d', change: '−18%', color: '#6af7e8', dir: '↓' },
    { label: 'Work hours', slope: '−0.2 h/d', change: '−15%', color: '#7c6af7', dir: '↓' },
    { label: 'Creative output', slope: '+0.15/d', change: '+28%', color: '#d06af7', dir: '↑' },
    { label: 'Social time', slope: '+0.04/d', change: '+8%', color: '#f7c46a', dir: '↑' },
    { label: 'Mood score', slope: '+0.06/d', change: '+9%', color: '#6af79a', dir: '↑' },
  ]
  const heatCal = Array.from({ length: 91 }, (_, i) => +(5 + i * 0.04 + (r() - 0.5) * 1).toFixed(2))
  return { enjoyment, multiMetric, metrics, heatCal }
}

export function correlationsData() {
  const r = seeded(99)
  const matrix = [
    { a: 'Sleep',    b: 'Mood',    r: 0.73,  p: 0.001, n: 142 },
    { a: 'Social',   b: 'Energy',  r: 0.61,  p: 0.003, n: 98  },
    { a: 'Exercise', b: 'Mood',    r: 0.44,  p: 0.012, n: 87  },
    { a: 'Caffeine', b: 'Energy',  r: 0.33,  p: 0.041, n: 120 },
    { a: 'Nature',   b: 'Mood',    r: 0.52,  p: 0.008, n: 44  },
    { a: 'Fasting',  b: 'Focus',   r: 0.38,  p: 0.028, n: 33  },
    { a: 'Screen',   b: 'Sleep',   r: -0.58, p: 0.002, n: 157 },
    { a: 'Sugar',    b: 'Energy',  r: -0.51, p: 0.005, n: 63  },
    { a: 'Alcohol',  b: 'Sleep',   r: -0.67, p: 0.001, n: 48  },
    { a: 'Work hrs', b: 'Mood',    r: -0.28, p: 0.062, n: 130 },
  ]
  const lagData = [
    { lag: '0h', r: 0.38 }, { lag: '3h', r: 0.51 }, { lag: '6h', r: 0.67 },
    { lag: '12h', r: 0.73 }, { lag: '18h', r: 0.64 }, { lag: '24h', r: 0.58 },
    { lag: '36h', r: 0.44 }, { lag: '48h', r: 0.31 }, { lag: '72h', r: 0.19 },
  ]
  const scatter = Array.from({ length: 60 }, () => ({
    x: +(300 + r() * 300).toFixed(0), y: +(3 + r() * 6).toFixed(1),
  }))
  return { matrix, lagData, scatter }
}

export function triggersData() {
  const chains = [
    { trigger: 'Stress spike',    mechanism: 'Cortisol rise',        target: 'Sugar craving',      lag: 1.5,  conf: 88.7, seen: 47, positive: false },
    { trigger: 'Poor sleep',      mechanism: 'Low energy',           target: 'Irritability',       lag: 6.0,  conf: 84.2, seen: 38, positive: false },
    { trigger: 'Missed meal',     mechanism: 'Blood sugar drop',     target: 'Low energy',         lag: 2.5,  conf: 79.1, seen: 52, positive: false },
    { trigger: 'Flow state',      mechanism: 'Deep focus',           target: 'High satisfaction',  lag: 0.5,  conf: 91.3, seen: 29, positive: true  },
    { trigger: 'Alcohol',         mechanism: 'Sleep disruption',     target: 'Next-day chaos',     lag: 8.0,  conf: 76.4, seen: 23, positive: false },
    { trigger: 'Late screen',     mechanism: 'Melatonin suppress.',  target: 'Poor sleep',         lag: 1.0,  conf: 72.8, seen: 61, positive: false },
    { trigger: 'Exercise',        mechanism: 'Endorphin release',    target: 'Better mood',        lag: 0.5,  conf: 68.9, seen: 71, positive: true  },
    { trigger: 'Social conflict', mechanism: 'Emotional arousal',    target: 'Rumination',         lag: 0.25, conf: 83.5, seen: 18, positive: false },
    { trigger: 'Meditation',      mechanism: 'HRV increase',        target: 'Reduced reactivity', lag: 0.5,  conf: 65.2, seen: 34, positive: true  },
    { trigger: 'Nature walk',     mechanism: 'Default mode net.',    target: 'Creative insight',   lag: 2.0,  conf: 61.8, seen: 22, positive: true  },
    { trigger: 'Cold shower',     mechanism: 'Norepinephrine',       target: 'Alertness',          lag: 0.08, conf: 87.1, seen: 41, positive: true  },
    { trigger: 'Late coffee',     mechanism: 'Adenosine block',      target: 'Poor sleep',         lag: 5.0,  conf: 69.4, seen: 55, positive: false },
  ]
  const hourlyFreq = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    triggers: h >= 6 && h <= 9 ? 3.2 : h >= 12 && h <= 14 ? 2.8 : h >= 18 && h <= 22 ? 4.1 : 0.9,
  }))
  return { chains, hourlyFreq }
}

export function genresData() {
  const r = seeded(55)
  const archetypes = [
    { name: 'Flow State Hunter', pct: 28, enjoyment: 8.7, duration: 3.4, color: '#6af79a', peak: '10 AM', days: 'Weekdays', events: ['Deep work', 'Creative session', 'Research', 'Writing'], mood: 9.1, energy: 8.4, focus: 9.6 },
    { name: 'Night Owl Creator', pct: 18, enjoyment: 7.9, duration: 2.8, color: '#7c6af7', peak: '10 PM', days: 'Any',      events: ['Side projects', 'Music', 'Reading', 'Planning'],        mood: 7.4, energy: 7.8, focus: 8.2 },
    { name: 'Social Butterfly',  pct: 22, enjoyment: 7.4, duration: 4.1, color: '#f7c46a', peak: '7 PM',  days: 'Weekends', events: ['Dinner', 'Events', 'Calls', 'Outings'],                  mood: 8.2, energy: 7.2, focus: 4.8 },
    { name: 'Athlete Mode',      pct: 14, enjoyment: 7.1, duration: 1.8, color: '#6af7e8', peak: '6:30 AM', days: 'Weekdays', events: ['Gym', 'Run', 'Yoga', 'Swim'],                          mood: 7.8, energy: 9.1, focus: 6.5 },
    { name: 'The Recoverer',     pct: 18, enjoyment: 6.2, duration: 5.2, color: '#d06af7', peak: '12 PM', days: 'Weekends', events: ['Rest', 'Netflix', 'Slow lunch', 'Nap'],                  mood: 6.8, energy: 5.4, focus: 4.2 },
  ]
  const transitions = [
    { from: 'Flow Hunter', to: 'Athlete Mode', prob: 34, color: '#6af79a' },
    { from: 'Athlete Mode', to: 'Flow Hunter', prob: 58, color: '#6af7e8' },
    { from: 'Social Butterfly', to: 'Recoverer', prob: 71, color: '#d06af7' },
    { from: 'Recoverer', to: 'Flow Hunter', prob: 44, color: '#6af79a' },
    { from: 'Night Owl', to: 'Recoverer', prob: 39, color: '#d06af7' },
    { from: 'Flow Hunter', to: 'Social Butterfly', prob: 28, color: '#f7c46a' },
  ]
  const heatCal = Array.from({ length: 91 }, () => Math.floor(r() * 5))
  return { archetypes, transitions, heatCal }
}
