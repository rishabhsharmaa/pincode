import { MapPin, Search, LayoutGrid } from 'lucide-react';

const TABS = [
  { id: 'search', label: 'Quick Search', icon: Search },
  { id: 'browse', label: 'Browse All', icon: LayoutGrid },
];

export default function Navbar({ activeTab, onTabChange }) {
  return (
    <nav
      className="w-full sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 shadow-md"
      style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
    >
      <div
        className="w-full max-w-6xl px-4 md:px-6 flex items-center justify-between h-16"
        style={{ width: '100%', maxWidth: '1152px', margin: '0 auto' }}
      >
        {/* ── Logo ── */}
        <button
          onClick={() => onTabChange('search')}
          className="flex items-center gap-2.5 group focus-ring rounded-lg cursor-pointer"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform duration-150 group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #3b82f6, #7c3aed)',
            }}
          >
            <MapPin size={16} color="white" strokeWidth={2.5} />
          </div>
          <div className="leading-none text-left">
            <span className="text-[15px] font-bold text-white">Pincode</span>
            <span className="text-[15px] font-bold ml-1 text-indigo-400">Explorer</span>
          </div>
        </button>

        {/* ── Desktop Tabs ── */}
        <div className="hidden sm:flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`tab-btn flex items-center gap-1.5 ${isActive ? 'active' : ''}`}
              >
                <Icon size={14} strokeWidth={isActive ? 2.5 : 2} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── Right: GitHub ── */}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-white transition-colors duration-150 focus-ring hover:bg-slate-800/60"
          title="View on GitHub"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
          </svg>
        </a>
      </div>

      {/* ── Mobile Tabs ── */}
      <div className="sm:hidden flex gap-1.5 px-4 pb-2.5 overflow-x-auto justify-center w-full">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`tab-btn flex items-center gap-1.5 text-xs whitespace-nowrap ${isActive ? 'active' : ''}`}
            >
              <Icon size={13} strokeWidth={isActive ? 2.5 : 2} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
