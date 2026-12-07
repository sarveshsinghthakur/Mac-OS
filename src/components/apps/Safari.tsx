import { useState, useEffect, useRef } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Tab {
  id: string;
  title: string;
  url: string;
  loading: boolean;
  history: string[];
  historyIndex: number;
}

const HOME_PAGE = 'macbook-pro.local';


interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

const SearchResults: React.FC<{ query: string }> = ({ query }) => {
  const theme = useSystemStore((s) => s.theme);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetch(`/api/search?q=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const list: SearchResult[] = Array.isArray(data.results) ? data.results : [];
        setResults(list);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError('Search is unavailable right now.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  const ddgUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}`;

  return (
    <div className={cn('flex-1 overflow-y-auto p-6', theme === 'dark' ? 'bg-[#1E1E20]' : 'bg-[#FAFAFA]')}>
      <div className='max-w-2xl mx-auto'>
        <h2 className={cn('text-lg font-semibold mb-1', theme === 'dark' ? 'text-white' : 'text-gray-900')}>
          Results for "{query}"
        </h2>
        <p className={cn('text-xs mb-4', theme === 'dark' ? 'text-white/50' : 'text-gray-500')}>
          In-site search - tap a result to open it in a real browser tab
        </p>
        {loading ? (
          <p className={cn('text-sm', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>Searching...</p>
        ) : error ? (
          <p className={cn('text-sm mb-3', theme === 'dark' ? 'text-white/70' : 'text-gray-600')}>{error}</p>
        ) : results.length === 0 ? (
          <p className={cn('text-sm', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>No results found. Try different words, or search on Google.</p>
        ) : (
          <div className='flex flex-col gap-4'>
            {results.map((r, i) => (
              <div key={`${r.url}-${i}`}>
                <button onClick={() => window.open(r.url, '_blank', 'noopener,noreferrer')} className='text-left text-blue-500 hover:underline text-sm font-medium block'>
                  {r.title || r.url}
                </button>
                <div className={cn('text-[11px] truncate', theme === 'dark' ? 'text-white/40' : 'text-gray-400')}>{r.url}</div>
                {r.snippet ? (
                  <p className={cn('text-xs leading-relaxed', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>{r.snippet}</p>
                ) : null}
              </div>
            ))}
          </div>
        )}
        <div className='flex gap-2 mt-6'>
          <button onClick={() => window.open(googleUrl, '_blank', 'noopener,noreferrer')} className='px-3 py-1.5 rounded-full bg-blue-500 text-white text-xs font-medium hover:bg-blue-600'>Search on Google</button>
          <button onClick={() => window.open(ddgUrl, '_blank', 'noopener,noreferrer')} className={cn('px-3 py-1.5 rounded-full text-xs', theme === 'dark' ? 'bg-white/10 text-white/80 hover:bg-white/20' : 'bg-black/10 text-gray-700 hover:bg-black/20')}>DuckDuckGo</button>
        </div>
      </div>
    </div>
  );
};

const Safari: React.FC<{ windowId: string }> = () => {
  const theme = useSystemStore((s) => s.theme);
  const [tabs, setTabs] = useState<Tab[]>([
    { id: 't1', title: 'Start Page', url: HOME_PAGE, loading: false, history: [HOME_PAGE], historyIndex: 0 },
  ]);
  const [activeTabId, setActiveTabId] = useState('t1');
  const [urlInput, setUrlInput] = useState(HOME_PAGE);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const activeTab = tabs.find((t) => t.id === activeTabId);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const navigate = (url: string) => {
    if (!url) return;
    let targetUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://') && !url.includes('://')) {
      if (url === HOME_PAGE) {
        targetUrl = HOME_PAGE;
      } else if (url.includes('.') && !url.includes(' ')) {
        targetUrl = `https://${url}`;
      } else {
        targetUrl = `search:${url}`;
      }
    }
    setUrlInput(targetUrl);
    setTabs(tabs.map((t) => {
      if (t.id !== activeTabId) return t;
      const newHistory = [...t.history.slice(0, t.historyIndex + 1), targetUrl];
      return {
        ...t,
        url: targetUrl,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        loading: true,
        title: targetUrl,
      };
    }));
    setTimeout(() => {
      setTabs((prev) => prev.map((t) => t.id === activeTabId ? { ...t, loading: false, title: getTitleFromUrl(targetUrl) } : t));
    }, 800);
  };

  const getTitleFromUrl = (url: string): string => {
    if (url.startsWith('search:')) return url.slice(7) + ' - Search';
    try {
      const u = new URL(url);
      return u.hostname.replace('www.', '');
    } catch {
      return url;
    }
  };

  const goBack = () => {
    if (!activeTab || activeTab.historyIndex <= 0) return;
    const newIndex = activeTab.historyIndex - 1;
    const url = activeTab.history[newIndex];
    setUrlInput(url);
    setTabs(tabs.map((t) => t.id === activeTabId ? { ...t, historyIndex: newIndex, url } : t));
  };

  const goForward = () => {
    if (!activeTab || activeTab.historyIndex >= activeTab.history.length - 1) return;
    const newIndex = activeTab.historyIndex + 1;
    const url = activeTab.history[newIndex];
    setUrlInput(url);
    setTabs(tabs.map((t) => t.id === activeTabId ? { ...t, historyIndex: newIndex, url } : t));
  };

  const newTab = () => {
    const id = `t-${Date.now()}`;
    setTabs([...tabs, { id, title: 'Start Page', url: HOME_PAGE, loading: false, history: [HOME_PAGE], historyIndex: 0 }]);
    setActiveTabId(id);
    setUrlInput(HOME_PAGE);
  };

  const closeTab = (id: string) => {
    if (tabs.length === 1) return;
    const newTabs = tabs.filter((t) => t.id !== id);
    setTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs[0].id);
      setUrlInput(newTabs[0].url);
    }
  };

  const canGoBack = activeTab && activeTab.historyIndex > 0;
  const canGoForward = activeTab && activeTab.historyIndex < activeTab.history.length - 1;

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('flex items-center px-2 pt-2 gap-1', theme === 'dark' ? 'bg-[#1E1E20]' : 'bg-[#ECECEC]')}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            onClick={() => { setActiveTabId(tab.id); setUrlInput(tab.url); }}
            className={cn(
              'group flex items-center gap-2 max-w-[200px] px-3 h-8 rounded-t-md text-xs cursor-pointer transition-colors',
              activeTabId === tab.id
                ? (theme === 'dark' ? 'bg-[#2A2A2C] text-white' : 'bg-white text-gray-900')
                : (theme === 'dark' ? 'bg-white/5 text-white/70 hover:bg-white/10' : 'bg-black/5 text-gray-700 hover:bg-black/10')
            )}
          >
            <span className="truncate flex-1">{tab.title}</span>
            <button
              onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}
              className="opacity-0 group-hover:opacity-100 w-4 h-4 rounded-full hover:bg-black/20 flex items-center justify-center"
            >×</button>
          </div>
        ))}
        <button
          onClick={newTab}
          className={cn('w-7 h-7 rounded-md flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}
        >+</button>
      </div>
      <div className={cn('h-10 flex items-center px-2 gap-2 border-b', theme === 'dark' ? 'border-white/5 bg-[#2A2A2C]' : 'border-black/5 bg-white')}>
        <button
          onClick={goBack}
          disabled={!canGoBack}
          className={cn('w-7 h-7 rounded flex items-center justify-center', canGoBack ? '' : 'opacity-30', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          onClick={goForward}
          disabled={!canGoForward}
          className={cn('w-7 h-7 rounded flex items-center justify-center', canGoForward ? '' : 'opacity-30', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
        <div className={cn('flex-1 flex items-center gap-2 px-3 h-7 rounded-md', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
          {activeTab?.loading ? (
            <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin opacity-60" />
          ) : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          )}
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && navigate(urlInput)}
            className="flex-1 bg-transparent outline-none text-xs"
          />
        </div>
        <button onClick={() => setShowBookmarks(!showBookmarks)} className={cn('w-7 h-7 rounded flex items-center justify-center text-xs', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>📚</button>
        <button onClick={() => setShowHistory(!showHistory)} className={cn('w-7 h-7 rounded flex items-center justify-center text-xs', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>🕐</button>
        <button onClick={() => setTabs(tabs.map((t) => t.id === activeTabId ? { ...t, url: HOME_PAGE, history: [HOME_PAGE], historyIndex: 0, title: 'Start Page' } : t))} className={cn('w-7 h-7 rounded flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>🏠</button>
      </div>
      <div className="flex-1 overflow-hidden relative">
        {activeTab?.url === HOME_PAGE ? (
          <div className={cn('w-full h-full p-8 overflow-y-auto', theme === 'dark' ? 'bg-[#1E1E20]' : 'bg-[#FAFAFA]')}>
            <h1 className={cn('text-3xl font-semibold mb-2', theme === 'dark' ? 'text-white' : 'text-gray-900')}>Start Page</h1>
            <p className={cn('text-sm mb-6', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>Your favorite websites</p>
            <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && navigate(urlInput)} placeholder='Search or enter a website' className='w-full max-w-md px-4 py-2 rounded-full border text-sm outline-none mb-6' />
            <div className="grid grid-cols-6 gap-3 max-w-2xl">
              {[
                { name: 'Apple', url: 'apple.com', color: 'from-gray-700 to-black' },
                { name: 'Google', url: 'google.com', color: 'from-blue-400 to-blue-600' },
                { name: 'GitHub', url: 'github.com', color: 'from-gray-800 to-black' },
                { name: 'YouTube', url: 'youtube.com', color: 'from-red-500 to-red-700' },
                { name: 'Twitter', url: 'twitter.com', color: 'from-blue-400 to-blue-500' },
                { name: 'Wikipedia', url: 'wikipedia.org', color: 'from-gray-600 to-gray-800' },
                { name: 'Reddit', url: 'reddit.com', color: 'from-orange-500 to-red-500' },
                { name: 'Amazon', url: 'amazon.com', color: 'from-yellow-500 to-orange-500' },
                { name: 'Netflix', url: 'netflix.com', color: 'from-red-600 to-red-800' },
                { name: 'Spotify', url: 'spotify.com', color: 'from-green-500 to-green-700' },
                { name: 'LinkedIn', url: 'linkedin.com', color: 'from-blue-600 to-blue-800' },
                { name: 'Hacker News', url: 'news.ycombinator.com', color: 'from-orange-500 to-orange-700' },
              ].map((s) => (
                <button
                  key={s.name}
                  onClick={() => navigate(s.url)}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className={cn('w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center text-white text-lg font-semibold transition-transform group-hover:scale-110', s.color)}>
                    {s.name.charAt(0)}
                  </div>
                  <span className={cn('text-[10px]', theme === 'dark' ? 'text-white/80' : 'text-gray-700')}>{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        ) : activeTab && activeTab.url.startsWith('search:') ? (
          <SearchResults query={activeTab.url.slice(7)} />
        ) : (
        <div className='w-full h-full flex flex-col'>
            <div className='flex items-center gap-2 px-3 py-1.5 text-xs bg-amber-500/15 text-amber-700 border-b border-amber-500/20'>
              <span className='flex-1'>Every page loads through this simulator's proxy, so most sites work inline. If one still refuses automated requests, use Open in new tab.</span>
              <button onClick={() => setReloadKey((k) => k + 1)} className='px-2 py-0.5 rounded bg-black/10 hover:bg-black/20'>Reload</button>
              <button onClick={() => { if (activeTab && activeTab.url.startsWith('http')) window.open(activeTab.url, '_blank', 'noopener,noreferrer'); }} className='px-2 py-0.5 rounded bg-blue-500 text-white hover:bg-blue-600'>Open in new tab</button>
              <button onClick={() => setTabs(tabs.map((t) => t.id === activeTabId ? { ...t, url: HOME_PAGE, history: [HOME_PAGE], historyIndex: 0, title: 'Start Page' } : t))} className='px-2 py-0.5 rounded bg-black/10 hover:bg-black/20'>Home</button>
            </div>
            <iframe key={`${(activeTab?.url ?? '')}-${reloadKey}`} src={activeTab ? `/api/proxy?url=${encodeURIComponent(activeTab.url)}` : ''} title={activeTab?.title || 'Web page'} className='flex-1 w-full border-0 bg-white' sandbox='allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads' allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share' />
          </div>
        )}
      </div>
    </div>
  );
};

export { Safari };
