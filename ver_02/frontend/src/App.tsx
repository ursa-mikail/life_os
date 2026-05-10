import React, { useState, useEffect, useCallback } from 'react';
import { RhythmsTab } from './components/tabs/RhythmsTab';
import { ChaosTab } from './components/tabs/ChaosTab';
import { TrendsTab } from './components/tabs/TrendsTab';
import { CorrelationsTab } from './components/tabs/CorrelationsTab';
import { TriggersTab } from './components/tabs/TriggersTab';
import { GenresTab } from './components/tabs/GenresTab';
import { LiveFeed } from './components/ui/LiveFeed';
import { SearchBar } from './components/ui/SearchBar';
import { SearchResults } from './components/ui/SearchResults';
import { InsightsPanel } from './components/InsightsPanel';
import { useWebSocket } from './hooks/useWebSocket';
import { DEFAULT_CONTROLS } from './types/controls';
import type { TabId, Event } from './types';
import type { AllControls } from './types/controls';

const PAGES: { id: TabId; icon: string; label: string; description: string; color: string }[] = [
  { id: 'rhythms',      icon: '🌊', label: 'Rhythms',      description: 'Biological & behavioral cycles',  color: '#7c6af7' },
  { id: 'chaos',        icon: '🎲', label: 'Chaos',         description: 'Life unpredictability score',     color: '#f76a6a' },
  { id: 'trends',       icon: '📈', label: 'Trends',        description: 'Upward & downward movements',     color: '#6af79a' },
  { id: 'correlations', icon: '🔗', label: 'Correlations',  description: 'What things go together',         color: '#6af7e8' },
  { id: 'triggers',     icon: '⚡', label: 'Triggers',      description: 'Events that cause other events',  color: '#f7c46a' },
  { id: 'genres',       icon: '🧬', label: 'Genres',        description: 'Your behavioral archetypes',      color: '#d06af7' },
];

type SubTabId = 'controls' | 'insights' | 'live';
const SUB_TABS: { id: SubTabId; label: string; icon: string }[] = [
  { id: 'controls', label: 'Charts & Controls', icon: '📊' },
  { id: 'insights', label: 'Deep Insights',     icon: '💡' },
  { id: 'live',     label: 'Live Feed',          icon: '📡' },
];

const LivePanel: React.FC<{ liveUpdate: any; connected: boolean }> = ({ liveUpdate, connected }) => (
  <div className="h-full overflow-y-auto p-6 space-y-6">
    <div className="text-[10px] font-mono text-text-faint uppercase tracking-widest mb-4">Right Now</div>
    <div className="grid grid-cols-2 gap-3">
      {[
        { icon: '🌊', label: 'Peak hour',   value: '9:00 AM',  sub: 'most productive',  color: '#7c6af7' },
        { icon: '🎲', label: 'Chaos score', value: (liveUpdate?.payload.chaos_score || 24.7).toFixed(1), sub: 'today', color: '#f7c46a' },
        { icon: '📈', label: 'Enjoyment',   value: '7.4 →',    sub: '30-day trend',     color: '#6af79a' },
        { icon: '⚡', label: 'Top trigger', value: 'poor sleep',sub: '84% confidence',  color: '#f76a6a' },
        { icon: '💤', label: 'Sleep last',  value: '7.1h',     sub: 'last night',       color: '#6af7e8' },
        { icon: '🎯', label: 'Focus hrs',   value: '3.4h',     sub: 'today so far',     color: '#d06af7' },
      ].map(card => (
        <div key={card.label} className="p-4 rounded-2xl border transition-all hover:scale-[1.02]"
          style={{ borderColor: `${card.color}25`, background: `${card.color}08` }}>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">{card.icon}</span>
            <span className="text-[10px] text-text-faint font-mono uppercase tracking-wider">{card.label}</span>
          </div>
          <div className="font-mono font-bold text-lg leading-none mb-1" style={{ color: card.color }}>{card.value}</div>
          <div className="text-[10px] text-text-faint">{card.sub}</div>
        </div>
      ))}
    </div>
    <div className="text-[10px] font-mono text-text-faint uppercase tracking-widest mb-4 mt-6">Activity Stream</div>
    <LiveFeed liveUpdate={liveUpdate} connected={connected} />
  </div>
);

export default function App() {
  const [activePage, setActivePage]   = useState<TabId>('rhythms');
  const [activeSubTabs, setActiveSubTabs] = useState<Record<TabId, SubTabId>>({
    rhythms: 'controls', chaos: 'controls', trends: 'controls',
    correlations: 'controls', triggers: 'controls', genres: 'controls',
  });

  // ── Single source of truth for all control state ──────────────────────────
  const [controls, setControls] = useState<AllControls>(DEFAULT_CONTROLS);
  const updateControls = useCallback(<K extends keyof AllControls>(tab: K, value: AllControls[K]) => {
    setControls(prev => ({ ...prev, [tab]: value }));
  }, []);

  const [searchResults, setSearchResults] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery]     = useState('');
  const [showSearch, setShowSearch]       = useState(false);
  const { lastUpdate, connected }         = useWebSocket();

  const activeDef    = PAGES.find(p => p.id === activePage)!;
  const currentSubTab = activeSubTabs[activePage];

  const setSubTab = useCallback((sub: SubTabId) => {
    setActiveSubTabs(prev => ({ ...prev, [activePage]: sub }));
  }, [activePage]);

  const handleSearchResults = (events: Event[], query: string) => {
    setSearchResults(events); setSearchQuery(query);
    if (query) setShowSearch(true);
  };
  const handleCloseSearch = () => { setSearchResults([]); setSearchQuery(''); setShowSearch(false); };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.altKey) {
        const idx = PAGES.findIndex(p => p.id === activePage);
        if (e.key === 'ArrowRight') setActivePage(PAGES[(idx + 1) % PAGES.length].id);
        if (e.key === 'ArrowLeft')  setActivePage(PAGES[(idx - 1 + PAGES.length) % PAGES.length].id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activePage]);

  // Render the correct sidebar control, passing value+onChange
  const renderSidebar = () => {
    switch (activePage) {
      case 'rhythms':      return <RhythmsTab      value={controls.rhythms}      onChange={v => updateControls('rhythms', v)} />;
      case 'chaos':        return <ChaosTab         value={controls.chaos}        onChange={v => updateControls('chaos', v)} />;
      case 'trends':       return <TrendsTab        value={controls.trends}       onChange={v => updateControls('trends', v)} />;
      case 'correlations': return <CorrelationsTab  value={controls.correlations} onChange={v => updateControls('correlations', v)} />;
      case 'triggers':     return <TriggersTab      value={controls.triggers}     onChange={v => updateControls('triggers', v)} />;
      case 'genres':       return <GenresTab        value={controls.genres}       onChange={v => updateControls('genres', v)} />;
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-void">

      {/* TOPBAR */}
      <header className="flex-shrink-0 flex items-center gap-0 h-14 border-b border-border glass z-20">
        <div className="flex items-center gap-2.5 px-4 flex-shrink-0 border-r border-border h-full">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: `${activeDef.color}20`, border: `1px solid ${activeDef.color}40` }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="5" stroke={activeDef.color} strokeWidth="1.5" />
              <path d="M4 7C4 7 5 5 7 7C9 9 10 7 10 7" stroke={activeDef.color} strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold text-text leading-none">LifeOS</div>
            <div className="text-[9px] text-text-faint font-mono leading-none mt-0.5">behavioral intelligence</div>
          </div>
        </div>

        <nav className="flex items-end h-full flex-1 px-2 gap-0.5 overflow-x-auto">
          {PAGES.map(page => {
            const isActive = activePage === page.id;
            return (
              <button key={page.id} onClick={() => setActivePage(page.id)}
                className={`relative flex items-center gap-2 px-4 h-full text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 border-b-[3px] ${
                  isActive ? 'text-text' : 'text-text-dim border-transparent hover:text-text-dim hover:border-border'
                }`}
                style={isActive ? { borderBottomColor: page.color, background: `${page.color}08` } : {}}>
                <span className="text-base">{page.icon}</span>
                <span className="text-xs font-semibold">{page.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full"
                    style={{ background: `linear-gradient(90deg, transparent, ${page.color}, transparent)` }} />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 px-4 flex-shrink-0 border-l border-border h-full">
          <div className="w-48"><SearchBar onResults={handleSearchResults} /></div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-text-faint">
            <div className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-accent-green live-dot' : 'bg-text-faint'}`} />
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>
          <div className="hidden sm:block text-[11px] text-text-faint font-mono">
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold"
            style={{ background: `linear-gradient(135deg, ${activeDef.color}, ${activeDef.color}80)` }}>A</div>
        </div>
      </header>

      {/* SUB-TAB BAR */}
      <div className="flex-shrink-0 border-b border-border z-10" style={{ background: `${activeDef.color}04` }}>
        <div className="flex items-center h-10 px-4 gap-4">
          <div className="flex items-center gap-2 flex-shrink-0 border-r border-border pr-4">
            <div className="w-2 h-2 rounded-full" style={{ background: activeDef.color, boxShadow: `0 0 8px ${activeDef.color}` }} />
            <span className="text-xs font-mono text-text-dim uppercase tracking-widest">{activeDef.label}</span>
            <span className="text-[10px] text-text-faint hidden md:block">— {activeDef.description}</span>
          </div>
          <div className="flex items-center gap-1">
            {SUB_TABS.map(sub => {
              const isActive = currentSubTab === sub.id;
              return (
                <button key={sub.id} onClick={() => setSubTab(sub.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all duration-150 ${
                    isActive ? '' : 'text-text-faint hover:text-text-dim'
                  }`}
                  style={isActive ? { background: `${activeDef.color}18`, border: `1px solid ${activeDef.color}30`, color: activeDef.color } : {}}>
                  <span className="text-[11px]">{sub.icon}</span>
                  {sub.label}
                </button>
              );
            })}
          </div>
          <div className="ml-auto flex items-center gap-4 text-[10px] font-mono text-text-faint">
            <span>180 days</span>
            <span className="text-border">·</span>
            <span>~1,247 events</span>
            <span className="text-border">·</span>
            <span><kbd className="px-1.5 py-0.5 bg-muted rounded border border-border text-[9px]">alt ←→</kbd> navigate</span>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-hidden relative">
        {showSearch && searchQuery && (
          <div className="absolute inset-0 z-30 bg-void/95 backdrop-blur-sm">
            <SearchResults events={searchResults} query={searchQuery} onClose={handleCloseSearch} />
          </div>
        )}

        <div className="h-full relative">

          {/* Controls + Charts layer */}
          <div className={`absolute inset-0 flex overflow-hidden transition-all duration-300 ${
            currentSubTab === 'controls' ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-4 z-0 pointer-events-none'
          }`}>
            {/* Sidebar: controlled inputs, state lives in App */}
            <div className="flex-shrink-0 w-[300px] border-r border-border overflow-y-auto bg-surface/20">
              {renderSidebar()}
            </div>
            {/* Charts: receives controls as props, re-renders on every change */}
            <div className="flex-1 overflow-hidden">
              <InsightsPanel
                tabId={activePage}
                color={activeDef.color}
                viewMode="charts"
                controls={controls}
              />
            </div>
          </div>

          {/* Insights layer */}
          <div className={`absolute inset-0 transition-all duration-300 ${
            currentSubTab === 'insights' ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-4 z-0 pointer-events-none'
          }`}>
            <InsightsPanel
              tabId={activePage}
              color={activeDef.color}
              viewMode="insights"
              controls={controls}
            />
          </div>

          {/* Live layer */}
          <div className={`absolute inset-0 transition-all duration-300 ${
            currentSubTab === 'live' ? 'opacity-100 translate-x-0 z-10' : 'opacity-0 translate-x-4 z-0 pointer-events-none'
          }`}>
            <LivePanel liveUpdate={lastUpdate} connected={connected} />
          </div>

        </div>
      </div>

      {/* BOTTOM BAR */}
      <footer className="flex-shrink-0 flex items-center gap-4 px-4 h-7 border-t border-border bg-surface/30">
        <span className="text-[10px] font-mono text-text-faint">LifeOS v3.0</span>
        <span className="text-text-faint text-[10px]">·</span>
        <span className="text-[10px] text-text-faint">Go + PostgreSQL + React</span>
        <span className="text-text-faint text-[10px]">·</span>
        <div className="flex items-center gap-1">
          <div className={`w-1 h-1 rounded-full ${connected ? 'bg-accent-green' : 'bg-accent-hot'}`} />
          <span className="text-[10px] font-mono text-text-faint">{connected ? 'WebSocket connected' : 'Reconnecting...'}</span>
        </div>
        <div className="ml-auto text-[10px] font-mono text-text-faint">
          {lastUpdate && `Last update: ${new Date(lastUpdate.payload.timestamp).toLocaleTimeString()}`}
        </div>
      </footer>
    </div>
  );
}
