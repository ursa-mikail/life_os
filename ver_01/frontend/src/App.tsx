import React, { useState } from 'react'
import type { TabId } from './types'
import { useWebSocket } from './hooks/useWebSocket'
import { RhythmsTab }      from './components/tabs/RhythmsTab'
import { ChaosTab }        from './components/tabs/ChaosTab'
import { TrendsTab }       from './components/tabs/TrendsTab'
import { CorrelationsTab } from './components/tabs/CorrelationsTab'
import { TriggersTab }     from './components/tabs/TriggersTab'
import { GenresTab }       from './components/tabs/GenresTab'
import { DatabaseTab }     from './components/tabs/DatabaseTab'
import { MarketsTab }      from './components/tabs/MarketsTab'

const TABS = [
  { id: 'rhythms'      as TabId, label: 'Rhythms',      icon: '🌊', color: '#7c6af7', desc: 'Biological & behavioral cycles' },
  { id: 'chaos'        as TabId, label: 'Chaos',         icon: '🎲', color: '#f76a6a', desc: 'Life unpredictability index' },
  { id: 'trends'       as TabId, label: 'Trends',        icon: '📈', color: '#6af79a', desc: 'Upward & downward movements' },
  { id: 'correlations' as TabId, label: 'Correlations',  icon: '🔗', color: '#6af7e8', desc: 'What things go together' },
  { id: 'triggers'     as TabId, label: 'Triggers',      icon: '⚡', color: '#f7c46a', desc: 'Events that cause other events' },
  { id: 'genres'       as TabId, label: 'Genres',        icon: '🧬', color: '#d06af7', desc: 'Your behavioral archetypes' },
  { id: 'database'     as TabId, label: 'Database',      icon: '🗄',  color: '#6af7e8', desc: 'Raw PostgreSQL schema & data' },
  { id: 'markets'      as TabId, label: 'Markets',       icon: '📊', color: '#6af79a', desc: 'Pattern analysis & chart tools' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('rhythms')
  const { lastUpdate, connected } = useWebSocket()
  const tab = TABS.find(t => t.id === activeTab)!

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', overflow:'hidden' }}>
      {/* Topbar */}
      <header style={{ flexShrink:0, display:'flex', alignItems:'center', height:52, borderBottom:'1px solid #1e1e2e', background:'#0d0d14', zIndex:100 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'0 16px', borderRight:'1px solid #1e1e2e', height:'100%', flexShrink:0 }}>
          <div style={{ width:28, height:28, borderRadius:8, background:'rgba(124,106,247,0.15)', border:'1px solid rgba(124,106,247,0.4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14 }}>⬡</div>
          <div>
            <div style={{ fontSize:13, fontWeight:700, letterSpacing:-0.3 }}>LifeOS</div>
            <div style={{ fontSize:9, color:'#55557a', fontFamily:'monospace', textTransform:'uppercase', letterSpacing:1 }}>behavioral intelligence</div>
          </div>
        </div>
        <nav style={{ display:'flex', alignItems:'flex-end', height:'100%', flex:1, padding:'0 8px', gap:2, overflowX:'auto' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              display:'flex', alignItems:'center', gap:6, padding:'0 14px', height:'100%',
              fontSize:12, fontWeight:600, cursor:'pointer', border:'none', background:'none',
              color: activeTab === t.id ? '#e8e8f0' : '#55557a',
              borderBottom:`3px solid ${activeTab === t.id ? t.color : 'transparent'}`,
              transition:'all 0.15s', whiteSpace:'nowrap', flexShrink:0,
            }}>
              <span style={{ fontSize:15 }}>{t.icon}</span>{t.label}
            </button>
          ))}
        </nav>
        <div style={{ display:'flex', alignItems:'center', gap:12, padding:'0 16px', borderLeft:'1px solid #1e1e2e', height:'100%', flexShrink:0 }}>
          <div style={{ width:7, height:7, borderRadius:'50%', background: connected ? '#6af79a':'#55557a', boxShadow: connected ? '0 0 8px #6af79a':'none' }} className={connected ? 'live-dot':''} />
          <span style={{ fontSize:10, fontFamily:'monospace', color:'#55557a' }}>{connected ? 'LIVE':'OFFLINE'}</span>
          {lastUpdate && <span style={{ fontSize:10, fontFamily:'monospace', color:'#55557a' }}>{lastUpdate.payload.today_events} events today</span>}
          <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,#7c6af7,#d06af7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700 }}>A</div>
        </div>
      </header>

      {/* Subnav */}
      <div style={{ flexShrink:0, display:'flex', alignItems:'center', height:38, borderBottom:'1px solid #1e1e2e', padding:'0 16px', gap:16, background:'#0d0d14' }}>
        <div style={{ fontSize:10, fontFamily:'monospace', color:'#55557a' }}>{tab.icon} {tab.desc}</div>
        <div style={{ marginLeft:'auto', display:'flex', gap:16, fontSize:10, fontFamily:'monospace', color:'#55557a' }}>
          <span>180 days tracked</span>
          <span style={{ color:'#2a2a3e' }}>·</span>
          <span>~1,247 events</span>
          <span style={{ color:'#2a2a3e' }}>·</span>
          <span id="clockSpan">—</span>
        </div>
      </div>

      {/* Pages */}
      <div style={{ flex:1, overflow:'hidden', position:'relative' }}>
        {TABS.map(t => (
          <div key={t.id} style={{ position:'absolute', inset:0, overflowY:'auto', display: activeTab === t.id ? 'block':'none', background:'#06060a' }}>
            {t.id === 'rhythms'      && <RhythmsTab />}
            {t.id === 'chaos'        && <ChaosTab />}
            {t.id === 'trends'       && <TrendsTab />}
            {t.id === 'correlations' && <CorrelationsTab />}
            {t.id === 'triggers'     && <TriggersTab />}
            {t.id === 'genres'       && <GenresTab />}
            {t.id === 'database'     && <DatabaseTab />}
            {t.id === 'markets'      && <MarketsTab />}
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer style={{ flexShrink:0, display:'flex', alignItems:'center', gap:12, padding:'0 16px', height:28, borderTop:'1px solid #1e1e2e', background:'#0d0d14', fontSize:10, fontFamily:'monospace', color:'#55557a' }}>
        <span>LifeOS v2.0</span>
        <span style={{ color:'#2a2a3e' }}>·</span>
        <span>Go + PostgreSQL 16 + React + Recharts</span>
        <span style={{ color:'#2a2a3e' }}>·</span>
        <span>Pearson · Granger · k-means · Shannon entropy</span>
        <span style={{ marginLeft:'auto', color: connected ? '#6af79a':'#55557a' }}>{connected ? '● WebSocket connected':'○ reconnecting...'}</span>
      </footer>
      <ClockTick />
    </div>
  )
}

function ClockTick() {
  React.useEffect(() => {
    const tick = () => { const el = document.getElementById('clockSpan'); if (el) el.textContent = new Date().toLocaleTimeString() }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return null
}
