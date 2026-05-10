import React, { useMemo, useState } from 'react'
import {
  ComposedChart, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine,
  ResponsiveContainer, Cell,
} from 'recharts'
import { ChartTip, StatCard, ChartSection, InsightCard, Legend } from '../ui/SharedComponents'
import { seeded } from '../../data/generators'

const COLOR = '#6af79a'

// Build 365 days of Heikin-Ashi data upfront
function buildAllHeikin() {
  const r = seeded(33)
  let prevOpen = 5.8, prevClose = 5.8
  return Array.from({ length: 365 }, (_, i) => {
    const open  = 5.8 + i * 0.004 + (r() - 0.5) * 0.4
    const close = 5.8 + i * 0.004 + (r() - 0.5) * 0.6
    const high  = Math.max(open, close) + r() * 0.4
    const low   = Math.min(open, close) - r() * 0.35
    const haClose = (open + high + low + close) / 4
    const haOpen  = (prevOpen + prevClose) / 2
    const haHigh  = Math.max(high, haOpen, haClose)
    const haLow   = Math.min(low,  haOpen, haClose)
    prevOpen = haOpen; prevClose = haClose
    return {
      day: i + 1, label: `D${i + 1}`,
      open: +haOpen.toFixed(2), close: +haClose.toFixed(2),
      high: +haHigh.toFixed(2), low:   +haLow.toFixed(2),
      range: +(haHigh - haLow).toFixed(2),
      bullish: haClose >= haOpen,
    }
  })
}

const PERIOD_DAYS: Record<string, number> = { '1M': 30, '3M': 90, '6M': 180 }

export const MarketsTab: React.FC = () => {
  // ── state first, always ──────────────────────────────────────────────────
  const [chartType, setChartType] = useState<'heikin'|'renko'|'pf'>('heikin')
  const [period,    setPeriod]    = useState<'1M'|'3M'|'6M'>('3M')

  // ── derived data — depend on state ───────────────────────────────────────
  const allHeikin = useMemo(buildAllHeikin, [])
  const nDays = PERIOD_DAYS[period]

  const heikin = useMemo(() => allHeikin.slice(-nDays), [period, nDays])

  const rsiData = useMemo(() => {
    const r = seeded(88)
    return Array.from({ length: nDays }, (_, i) => ({
      day: `D${i + 1}`,
      rsi: +(45 + i * (20 / nDays) + (r() - 0.5) * 8).toFixed(1),
    }))
  }, [period, nDays])

  const volumeData = useMemo(() => {
    const r = seeded(44)
    return Array.from({ length: nDays }, (_, i) => ({
      day: `D${i + 1}`,
      events: Math.round(4 + r() * 8 + (i % 7 === 4 ? 5 : 0)),
    }))
  }, [period, nDays])

  const renkoData = useMemo(() => {
    const r = seeded(55)
    let price = 5.0
    const len = Math.floor(nDays / 4)
    return Array.from({ length: len }, (_, i) => {
      price += (r() - 0.4) * 0.5
      return { brick: i + 1, price: +price.toFixed(2), up: price > 5.0 + i * 0.04 }
    })
  }, [period, nDays])

  const btnStyle = (active: boolean, c = COLOR): React.CSSProperties => ({
    fontSize:11, padding:'4px 14px', borderRadius:20, fontFamily:'monospace',
    border:`1px solid ${active ? c+'80' : '#2a2a3e'}`,
    background: active ? c+'18' : 'transparent',
    color: active ? c : '#666', cursor:'pointer', transition:'all 0.15s',
  })

  return (
    <div style={{ display:'flex', flexDirection:'column' }}>
      {/* ── Filter bar ── */}
      <div style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 24px', borderBottom:'1px solid #1e1e2e', background:'#0d0d14', flexWrap:'wrap', flexShrink:0 }}>
        <span style={{ fontSize:9, fontFamily:'monospace', color:'#55557a', textTransform:'uppercase', letterSpacing:'0.1em' }}>Chart type:</span>
        {([['heikin','Heikin-Ashi'],['renko','Renko'],['pf','Point & Figure']] as const).map(([k,l]) => (
          <button key={k} onClick={() => setChartType(k)} style={btnStyle(chartType === k)}>{l}</button>
        ))}
        <span style={{ fontSize:9, fontFamily:'monospace', color:'#55557a', textTransform:'uppercase', letterSpacing:'0.1em', marginLeft:8 }}>Period:</span>
        {(['1M','3M','6M'] as const).map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={btnStyle(period === p, '#f7c46a')}>{p}</button>
        ))}
        <span style={{ fontSize:10, fontFamily:'monospace', color:'#55557a' }}>— {nDays} days · {heikin.length} candles</span>
      </div>

      <div style={{ padding:24 }}>
        <div style={{ marginBottom:24 }}>
          <h2 style={{ fontSize:22, fontWeight:700, marginBottom:8 }}>
            Behavioral patterns <span style={{ color:COLOR }}>mapped to market analysis</span>
            <span style={{ fontSize:12, fontWeight:400, color:'#55557a', marginLeft:12 }}>— {period} view · {nDays} days</span>
          </h2>
          <p style={{ fontSize:13, color:'#9090b0', lineHeight:1.6, maxWidth:700 }}>Your behavioral data follows the same pattern-recognition principles as financial markets. Trend, noise filtering, support/resistance — all apply to life metrics.</p>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(155px,1fr))', gap:12, marginBottom:20 }}>
          <StatCard label="Overall Trend"    value="UPTREND"  sub="enjoyment accelerating"       color={COLOR}    icon="📈" />
          <StatCard label="ATR (Volatility)" value="1.8 pts"  sub="avg true range, mood"         color="#6af7e8"  icon="📊" />
          <StatCard label="Support Level"    value="6.2"      sub="tested 3× — held"             color="#7c6af7"  icon="🎯" />
          <StatCard label="RSI Momentum"     value="62"       sub="strong, not yet overbought"   color="#f7c46a"  icon="🏹" />
        </div>

        {/* Primary chart — switchable type, sliced by period */}
        <ChartSection
          title={
            chartType === 'heikin' ? `Heikin-Ashi — ${period} View (${nDays} days)` :
            chartType === 'renko'  ? `Renko — Pure Price Movement (${period})` :
            `Point & Figure — Support & Resistance (${period})`
          }
          subtitle={
            chartType === 'heikin' ? 'GREEN = bullish candle · RED = bearish · no lower wick = strong uptrend · hover for OHLC' :
            chartType === 'renko'  ? 'Each brick = significant move only. Time ignored. New up-brick = buy signal.' :
            'X columns = rising demand · O columns = supply pressure · reversal = trend change'
          }>

          {chartType === 'heikin' && (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={heikin} margin={{ top:10, right:10, left:-20, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill:'#55557a', fontSize:9 }}
                    interval={Math.max(0, Math.floor(heikin.length / 10) - 1)}
                    axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} domain={[4,10]} />
                  <Tooltip content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const d = payload[0]?.payload
                    return (
                      <div style={{ background:'#11111a', border:'1px solid #2a2a3e', borderRadius:10, padding:'8px 12px', fontSize:11 }}>
                        <p style={{ fontFamily:'monospace', fontSize:9, color:'#55557a', marginBottom:4, textTransform:'uppercase', letterSpacing:'0.1em' }}>{d?.label}</p>
                        <p style={{ color: d?.bullish ? '#6af79a' : '#f76a6a', marginBottom:2 }}>{d?.bullish ? '🟢 Bullish' : '🔴 Bearish'}</p>
                        <p style={{ fontFamily:'monospace', color:'#9090b0' }}>O: {d?.open}  H: {d?.high}</p>
                        <p style={{ fontFamily:'monospace', color:'#9090b0' }}>L: {d?.low}   C: {d?.close}</p>
                      </div>
                    )
                  }} />
                  <ReferenceLine y={6.2} stroke="#7c6af750" strokeDasharray="4 4" label={{ value:'support 6.2', position:'right', fill:'#7c6af7', fontSize:9 }} />
                  <ReferenceLine y={9.0} stroke="#f7c46a40" strokeDasharray="4 4" label={{ value:'resistance 9.0', position:'right', fill:'#f7c46a', fontSize:9 }} />
                  <Bar dataKey="range" radius={[2,2,0,0]} name="Range">
                    {heikin.map((d, i) => <Cell key={i} fill={d.bullish ? 'rgba(106,247,154,0.75)' : 'rgba(247,106,106,0.75)'} />)}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
              <Legend items={[{ color:'#6af79a', label:'Bullish candle' },{ color:'#f76a6a', label:'Bearish candle' }]} />
            </>
          )}

          {chartType === 'renko' && (
            <>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={renkoData} margin={{ top:10, right:10, left:-20, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
                  <XAxis dataKey="brick" tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} domain={[4,8]} />
                  <Tooltip content={<ChartTip color={COLOR} />} />
                  <ReferenceLine y={5.0} stroke="#7c6af750" strokeDasharray="4 4" />
                  <Bar dataKey="price" name="Price" radius={[2,2,0,0]}>
                    {renkoData.map((d, i) => <Cell key={i} fill={d.up ? 'rgba(106,247,154,0.75)' : 'rgba(247,106,106,0.75)'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <p style={{ fontSize:10, color:'#55557a', marginTop:8 }}>Bricks form only on moves ≥0.3 pts. Time ignored. Current up-column = bullish trend.</p>
            </>
          )}

          {chartType === 'pf' && (
            <div style={{ padding:'16px 0' }}>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'flex-end' }}>
                {Array.from({ length: Math.min(16, Math.floor(nDays / 8)) }, (_, col) => {
                  const isUp = col % 3 !== 2
                  const height = 3 + Math.round(Math.abs(Math.sin(col) * 5))
                  return (
                    <div key={col} style={{ display:'flex', flexDirection:'column', gap:2 }}>
                      {Array.from({ length: height }, (_, row) => (
                        <div key={row} style={{ width:24, height:20, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontFamily:'monospace', fontWeight:700, color: isUp ? '#6af79a' : '#f76a6a' }}>
                          {isUp ? 'X' : 'O'}
                        </div>
                      ))}
                      <div style={{ fontSize:8, textAlign:'center', fontFamily:'monospace', color:'#55557a' }}>{(5 + col * 0.2).toFixed(1)}</div>
                    </div>
                  )
                })}
              </div>
              <p style={{ fontSize:10, color:'#55557a', marginTop:12 }}>X = rising demand, O = supply pressure. Current X column = bullish. Target: 9.4 based on box count.</p>
            </div>
          )}
        </ChartSection>

        {/* Expert workflow */}
        <ChartSection title="Expert Analysis Workflow — Applied to Your Life Data" subtitle="How professional traders analyse markets → how to analyse your behavioral data">
          <InsightCard rank={1} color="#7c6af7" title="Screen the Universe — Find Moving Metrics" detail="Use Chaos and Correlations pages. High relative volatility = active pattern. Sleep currently showing elevated variance — investigate."                    impact="FILTER" />
          <InsightCard rank={2} color={COLOR}   title="Set the Context — Major Trend"            detail="Trends page is your weekly chart. Enjoyment: strong uptrend since day 75. Sleep: downtrend. Work on the uptrend, defend against the downtrend." impact="TREND"  />
          <InsightCard rank={3} color="#f7c46a" title="Drill Down — Support & Resistance"        detail="Rhythms page is your daily chart. Support: 6.2 enjoyment (held 3×). Resistance: 9.0 (not yet broken). Building toward breakout."              impact="PATTERN"/>
          <InsightCard rank={4} color="#6af7e8" title="Wait for Confirmation — Momentum"         detail="Correlations page is your RSI. Sleep quality r=0.73 is your leading indicator. If sleep drops below 6.0 → expect mood pullback in 12h."        impact="SIGNAL" />
          <InsightCard rank={5} color="#d06af7" title="Manage the Trade — Risk & Target"         detail="Triggers page is your ATR stop-loss. Break Stress→Sugar (88.7%) = risk management. Exercise→Mood (68.9%) = take-profit level."               impact="EXECUTE"/>
        </ChartSection>

        {/* RSI + Volume — SLICED BY PERIOD */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <ChartSection title={`RSI Momentum — ${period}`} subtitle="Above 70 = overbought · below 30 = oversold">
            <ResponsiveContainer width="100%" height={190}>
              <LineChart data={rsiData} margin={{ top:5, right:10, left:-20, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
                <XAxis dataKey="day" tick={{ fill:'#55557a', fontSize:9 }}
                  interval={Math.max(0, Math.floor(rsiData.length / 8) - 1)}
                  axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} domain={[0,100]} />
                <Tooltip content={<ChartTip color="#f7c46a" />} />
                <ReferenceLine y={70} stroke="#f76a6a40" strokeDasharray="4 4" label={{ value:'70', position:'right', fill:'#f76a6a', fontSize:9 }} />
                <ReferenceLine y={50} stroke="#55557a40" strokeDasharray="2 4" />
                <ReferenceLine y={30} stroke="#6af79a40" strokeDasharray="4 4" label={{ value:'30', position:'right', fill:'#6af79a', fontSize:9 }} />
                <Line type="monotone" dataKey="rsi" stroke="#f7c46a" strokeWidth={2.5} dot={false} name="RSI" activeDot={{ r:5 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartSection>

          <ChartSection title={`Event Volume — ${period}`} subtitle="High volume = reliable signal · Fridays spike">
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={volumeData} margin={{ top:5, right:10, left:-20, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
                <XAxis dataKey="day" tick={{ fill:'#55557a', fontSize:9 }}
                  interval={Math.max(0, Math.floor(volumeData.length / 8) - 1)}
                  axisLine={false} tickLine={false} />
                <YAxis tick={{ fill:'#55557a', fontSize:10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTip color="#7c6af7" />} />
                <ReferenceLine y={7} stroke="#7c6af750" strokeDasharray="4 4" label={{ value:'avg 7', position:'right', fill:'#7c6af7', fontSize:9 }} />
                <Bar dataKey="events" radius={[2,2,0,0]} name="Events">
                  {volumeData.map((d, i) => <Cell key={i} fill={d.events > 10 ? '#f7c46a' : d.events < 5 ? '#55557a' : '#7c6af7'} fillOpacity={0.75} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartSection>
        </div>
      </div>
    </div>
  )
}
