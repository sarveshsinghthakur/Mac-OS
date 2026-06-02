import { useState, useRef, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Episode {
  id: string;
  title: string;
  show: string;
  duration: number;
  date: string;
  played: boolean;
  gradient: string;
  description: string;
}

interface Show {
  id: string;
  title: string;
  publisher: string;
  category: string;
  gradient: string;
  emoji: string;
  description: string;
  episodes: number;
}

const SHOWS: Show[] = [
  { id: 's1', title: 'The Daily', publisher: 'The New York Times', category: 'News', gradient: 'from-gray-800 to-black', emoji: '📰', description: 'This is what the news should sound like.', episodes: 1450 },
  { id: 's2', title: 'TED Talks Daily', publisher: 'TED', category: 'Education', gradient: 'from-red-500 to-red-700', emoji: '🎤', description: 'Ideas worth spreading.', episodes: 1320 },
  { id: 's3', title: 'Reply All', publisher: 'Gimlet', category: 'Tech', gradient: 'from-blue-400 to-blue-600', emoji: '💬', description: 'Stories about the internet.', episodes: 188 },
  { id: 's4', title: 'Radiolab', publisher: 'WNYC Studios', category: 'Science', gradient: 'from-purple-500 to-indigo-700', emoji: '🔬', description: 'Investigating a strange world.', episodes: 412 },
  { id: 's5', title: 'This American Life', publisher: 'WBEZ', category: 'Culture', gradient: 'from-blue-500 to-cyan-600', emoji: '🇺🇸', description: 'A weekly public radio program.', episodes: 845 },
  { id: 's6', title: '99% Invisible', publisher: 'Roman Mars', category: 'Design', gradient: 'from-orange-500 to-red-600', emoji: '🏛️', description: 'About all the thought that goes into things we don\'t think about.', episodes: 547 },
  { id: 's7', title: 'How I Built This', publisher: 'NPR', category: 'Business', gradient: 'from-emerald-500 to-teal-700', emoji: '🚀', description: 'Conversations with innovators and entrepreneurs.', episodes: 432 },
  { id: 's8', title: 'Huberman Lab', publisher: 'Scicomm Media', category: 'Health', gradient: 'from-amber-500 to-orange-700', emoji: '🧠', description: 'Science-based tools for everyday life.', episodes: 245 },
];

const EPISODES: Episode[] = [
  { id: 'e1', title: 'The Hidden Cost of Convenience', show: 'The Daily', duration: 1620, date: 'Today', played: false, gradient: 'from-gray-800 to-black', description: 'How modern conveniences are reshaping our world.' },
  { id: 'e2', title: 'The Power of Curiosity', show: 'TED Talks Daily', duration: 720, date: 'Yesterday', played: true, gradient: 'from-red-500 to-red-700', description: 'A talk on the importance of asking why.' },
  { id: 'e3', title: 'The Facebook Files', show: 'Reply All', duration: 2400, date: '2 days ago', played: false, gradient: 'from-blue-400 to-blue-600', description: 'Inside the whistleblower allegations.' },
  { id: 'e4', title: 'Colors', show: 'Radiolab', duration: 1800, date: '3 days ago', played: false, gradient: 'from-purple-500 to-indigo-700', description: 'A show about how color shapes our world.' },
  { id: 'e5', title: 'The Invisible Architect', show: '99% Invisible', duration: 1500, date: '1 week ago', played: true, gradient: 'from-orange-500 to-red-600', description: 'How design shapes our daily lives.' },
  { id: 'e6', title: 'Sleep and Your Brain', show: 'Huberman Lab', duration: 5400, date: '1 week ago', played: false, gradient: 'from-amber-500 to-orange-700', description: 'A deep dive into sleep neuroscience.' },
];

const Podcasts: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [tab, setTab] = useState<'listen' | 'library' | 'store' | 'now-playing'>('listen');
  const [selectedShow, setSelectedShow] = useState<Show | null>(null);
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isPlaying && activeEpisode) {
      intervalRef.current = window.setInterval(() => {
        setCurrentTime((t) => {
          if (t >= activeEpisode.duration) {
            setIsPlaying(false);
            return 0;
          }
          return t + 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, activeEpisode]);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = Math.floor(s % 60);
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const playEpisode = (ep: Episode) => {
    setActiveEpisode(ep);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className="flex-1 flex min-h-0">
        <div className={cn('w-52 flex-shrink-0 border-r', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          {([
            ['listen', '🎧', 'Listen Now'],
            ['library', '📚', 'Library'],
            ['store', '🔍', 'Browse'],
            ['now-playing', '▶', 'Now Playing'],
          ] as const).map(([key, icon, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                'w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors mt-2',
                tab === key
                  ? 'bg-purple-500 text-white'
                  : theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
              )}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'listen' && (
            <>
              <h1 className="text-2xl font-bold mb-4">Listen Now</h1>
              <h2 className="text-lg font-semibold mb-2">Latest Episodes</h2>
              <div className="space-y-2 mb-6">
                {EPISODES.slice(0, 4).map((ep) => (
                  <div
                    key={ep.id}
                    className={cn('flex items-center gap-3 p-2 rounded-lg transition-colors', theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5')}
                  >
                    <button
                      onClick={() => playEpisode(ep)}
                      className={cn('w-10 h-10 rounded-full bg-gradient-to-br flex items-center justify-center text-xl text-white flex-shrink-0', ep.gradient)}
                    >▶</button>
                    <div className="flex-1 min-w-0">
                      <div className={cn('font-semibold text-sm truncate', ep.played && 'opacity-60')}>{ep.title}</div>
                      <div className="text-xs opacity-60 truncate">{ep.show} · {ep.date}</div>
                    </div>
                    <div className="text-xs opacity-50">{formatTime(ep.duration)}</div>
                  </div>
                ))}
              </div>
              <h2 className="text-lg font-semibold mb-3">Your Shows</h2>
              <div className="grid grid-cols-4 gap-3">
                {SHOWS.slice(0, 4).map((show) => (
                  <button
                    key={show.id}
                    onClick={() => setSelectedShow(show)}
                    className={cn('text-left rounded-lg overflow-hidden transition-transform hover:scale-105', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}
                  >
                    <div className={cn('aspect-square bg-gradient-to-br flex items-center justify-center text-6xl', show.gradient)}>
                      {show.emoji}
                    </div>
                    <div className="p-2">
                      <div className="font-semibold text-xs truncate">{show.title}</div>
                      <div className="text-[10px] opacity-60 truncate">{show.publisher}</div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'library' && (
            <>
              <h1 className="text-2xl font-bold mb-4">Library</h1>
              <div className="grid grid-cols-4 gap-3">
                {SHOWS.map((show) => (
                  <button
                    key={show.id}
                    onClick={() => setSelectedShow(show)}
                    className={cn('text-left rounded-lg overflow-hidden transition-transform hover:scale-105', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}
                  >
                    <div className={cn('aspect-square bg-gradient-to-br flex items-center justify-center text-6xl', show.gradient)}>
                      {show.emoji}
                    </div>
                    <div className="p-2">
                      <div className="font-semibold text-xs truncate">{show.title}</div>
                      <div className="text-[10px] opacity-60 truncate">{show.publisher}</div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'store' && (
            <>
              <h1 className="text-2xl font-bold mb-4">Browse</h1>
              <div className={cn('rounded-xl p-6 mb-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white')}>
                <h2 className="text-xl font-bold mb-1">Featured Shows</h2>
                <p className="text-sm opacity-90">Hand-picked by Apple editors.</p>
              </div>
              <h2 className="text-lg font-semibold mb-3">Top Charts</h2>
              <div className="grid grid-cols-4 gap-3">
                {SHOWS.map((show) => (
                  <button
                    key={show.id}
                    onClick={() => setSelectedShow(show)}
                    className={cn('text-left rounded-lg overflow-hidden transition-transform hover:scale-105', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}
                  >
                    <div className={cn('aspect-square bg-gradient-to-br flex items-center justify-center text-6xl', show.gradient)}>
                      {show.emoji}
                    </div>
                    <div className="p-2">
                      <div className="font-semibold text-xs truncate">{show.title}</div>
                      <div className="text-[10px] opacity-60 truncate">{show.publisher}</div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'now-playing' && activeEpisode && (
            <div className="flex flex-col items-center justify-center h-full py-8">
              <div className={cn('w-64 h-64 rounded-2xl shadow-2xl bg-gradient-to-br flex items-center justify-center text-9xl mb-6', activeEpisode.gradient)}>
                🎙️
              </div>
              <h1 className="text-2xl font-bold text-center max-w-md">{activeEpisode.title}</h1>
              <p className="text-sm opacity-60 mb-6">{activeEpisode.show}</p>
              <div className="w-full max-w-md">
                <div className="w-full h-1.5 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-purple-500" style={{ width: `${(currentTime / activeEpisode.duration) * 100}%` }} />
                </div>
                <div className="flex justify-between text-xs opacity-60">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(activeEpisode.duration)}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-6">
                <button className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10">⏮</button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-16 h-16 rounded-full bg-purple-500 hover:bg-purple-600 text-white text-2xl flex items-center justify-center"
                >
                  {isPlaying ? '⏸' : '▶'}
                </button>
                <button className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10">⏭</button>
              </div>
            </div>
          )}
          {tab === 'now-playing' && !activeEpisode && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center opacity-50">
                <div className="text-6xl mb-2">🎧</div>
                <div className="text-sm">No episode playing</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {activeEpisode && (
        <div className={cn('h-16 flex items-center px-3 gap-3 border-t', theme === 'dark' ? 'border-white/5 bg-[#1E1E20]' : 'border-black/5 bg-[#FAFAFA]')}>
          <div className={cn('w-10 h-10 rounded bg-gradient-to-br flex-shrink-0', activeEpisode.gradient)} />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold truncate">{activeEpisode.title}</div>
            <div className="text-[10px] opacity-60 truncate">{activeEpisode.show}</div>
          </div>
          <div className="flex items-center gap-1">
            <button className="w-7 h-7 rounded flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10">⏮</button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center"
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button className="w-7 h-7 rounded flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10">⏭</button>
          </div>
          <div className="w-24 h-1 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full bg-purple-500" style={{ width: `${(currentTime / activeEpisode.duration) * 100}%` }} />
          </div>
        </div>
      )}
    </div>
  );
};

export { Podcasts };
