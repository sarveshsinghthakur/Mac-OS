import { useState, useRef, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  cover: string;
}

const PLAYLIST: Track[] = [
  { id: 't1', title: 'Sunset Boulevard', artist: 'The Weeknd', album: 'After Hours', duration: 200, cover: 'sunset' },
  { id: 't2', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', duration: 200, cover: 'city' },
  { id: 't3', title: 'Starboy', artist: 'The Weeknd', album: 'Starboy', duration: 230, cover: 'starboy' },
  { id: 't4', title: 'Save Your Tears', artist: 'The Weeknd', album: 'After Hours', duration: 215, cover: 'tears' },
  { id: 't5', title: 'Levitating', artist: 'Dua Lipa', album: 'Future Nostalgia', duration: 203, cover: 'future' },
  { id: 't6', title: 'Don\'t Start Now', artist: 'Dua Lipa', album: 'Future Nostalgia', duration: 183, cover: 'future' },
  { id: 't7', title: 'As It Was', artist: 'Harry Styles', album: 'Harry\'s House', duration: 167, cover: 'house' },
  { id: 't8', title: 'Watermelon Sugar', artist: 'Harry Styles', album: 'Fine Line', duration: 174, cover: 'fine' },
  { id: 't9', title: 'Anti-Hero', artist: 'Taylor Swift', album: 'Midnights', duration: 200, cover: 'midnights' },
  { id: 't10', title: 'Cruel Summer', artist: 'Taylor Swift', album: 'Lover', duration: 178, cover: 'lover' },
];

const COVER_GRADIENTS: Record<string, string> = {
  sunset: 'from-orange-500 via-pink-500 to-purple-600',
  city: 'from-blue-500 via-purple-500 to-pink-500',
  starboy: 'from-yellow-400 via-orange-500 to-red-500',
  tears: 'from-pink-400 via-red-500 to-purple-600',
  future: 'from-cyan-400 via-pink-500 to-orange-500',
  house: 'from-yellow-300 via-pink-400 to-purple-500',
  fine: 'from-pink-300 via-orange-300 to-yellow-300',
  midnights: 'from-indigo-900 via-blue-700 to-purple-500',
  lover: 'from-pink-300 via-yellow-200 to-blue-300',
};

const Music: React.FC<{ windowId: string }> = () => {
  const theme = useSystemStore((s) => s.theme);
  const [activeTrackId, setActiveTrackId] = useState('t1');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(70);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const activeTrack = PLAYLIST.find((t) => t.id === activeTrackId)!;

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = window.setInterval(() => {
        setCurrentTime((t) => {
          if (t >= activeTrack.duration) {
            next();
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
  }, [isPlaying, activeTrackId]);

  const next = () => {
    const idx = PLAYLIST.findIndex((t) => t.id === activeTrackId);
    if (shuffle) {
      let nextIdx = Math.floor(Math.random() * PLAYLIST.length);
      while (nextIdx === idx) nextIdx = Math.floor(Math.random() * PLAYLIST.length);
      setActiveTrackId(PLAYLIST[nextIdx].id);
    } else {
      setActiveTrackId(PLAYLIST[(idx + 1) % PLAYLIST.length].id);
    }
    setCurrentTime(0);
  };

  const prev = () => {
    if (currentTime > 3) {
      setCurrentTime(0);
      return;
    }
    const idx = PLAYLIST.findIndex((t) => t.id === activeTrackId);
    setActiveTrackId(PLAYLIST[(idx - 1 + PLAYLIST.length) % PLAYLIST.length].id);
    setCurrentTime(0);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('h-12 flex items-center px-4 border-b gap-4', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className="text-lg font-semibold">Library</div>
        <div className="flex-1" />
        <div className={cn('flex items-center gap-2 px-3 h-7 rounded-md', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input type="text" placeholder="Search" className="bg-transparent outline-none text-xs w-32" />
        </div>
      </div>
      <div className="flex-1 flex min-h-0">
        <div className={cn('w-72 flex-shrink-0 border-r p-4', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <div className={cn('aspect-square rounded-xl mb-4 bg-gradient-to-br shadow-2xl', COVER_GRADIENTS[activeTrack.cover])}>
            <div className="w-full h-full flex items-center justify-center text-6xl opacity-50">🎵</div>
          </div>
          <div className="font-semibold text-sm mb-1">{activeTrack.title}</div>
          <div className="text-xs opacity-60">{activeTrack.artist}</div>
          <div className="text-[10px] opacity-50 mt-0.5">{activeTrack.album}</div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-2xl font-semibold mb-4">Top Hits</h2>
            <div className="space-y-1">
              {PLAYLIST.map((track, i) => (
                <button
                  key={track.id}
                  onClick={() => { setActiveTrackId(track.id); setCurrentTime(0); setIsPlaying(true); }}
                  className={cn(
                    'w-full flex items-center gap-3 p-2 rounded text-left transition-colors',
                    activeTrackId === track.id
                      ? theme === 'dark' ? 'bg-pink-500/20' : 'bg-pink-50'
                      : (theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5')
                  )}
                >
                  <div className={cn('w-10 h-10 rounded bg-gradient-to-br flex items-center justify-center text-white text-xs font-semibold', COVER_GRADIENTS[track.cover])}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={cn('text-sm truncate', activeTrackId === track.id && 'text-pink-500 font-semibold')}>
                      {track.title}
                    </div>
                    <div className="text-xs opacity-60 truncate">{track.artist}</div>
                  </div>
                  <div className="text-xs opacity-50">{formatTime(track.duration)}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className={cn('h-20 flex items-center px-4 border-t', theme === 'dark' ? 'border-white/5 bg-[#1E1E20]' : 'border-black/5 bg-[#FAFAFA]')}>
        <div className={cn('w-12 h-12 rounded bg-gradient-to-br flex-shrink-0', COVER_GRADIENTS[activeTrack.cover])} />
        <div className="ml-3 w-40">
          <div className="text-xs font-semibold truncate">{activeTrack.title}</div>
          <div className="text-[10px] opacity-60 truncate">{activeTrack.artist}</div>
        </div>
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShuffle(!shuffle)}
              className={cn('w-7 h-7 rounded flex items-center justify-center', shuffle ? 'text-pink-500' : 'opacity-50 hover:opacity-100')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14 20h2v-2h-2v2zm-8-8h2V8H6v4zm0 4h2v-2H6v2zm0-8h2V6H6v2zm8-2h2V4h-2v2zm4 0h2V2h-2v2zm-4 8h2v-2h-2v2zm4 0h2v-2h-2v2z" opacity="0.3" />
              </svg>
            </button>
            <button onClick={prev} className="opacity-70 hover:opacity-100">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
              </svg>
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
            >
              {isPlaying ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="5" width="4" height="14" />
                  <rect x="14" y="5" width="4" height="14" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            <button onClick={next} className="opacity-70 hover:opacity-100">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </button>
            <button
              onClick={() => setRepeat(!repeat)}
              className={cn('w-7 h-7 rounded flex items-center justify-center', repeat ? 'text-pink-500' : 'opacity-50 hover:opacity-100')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
              </svg>
            </button>
          </div>
          <div className="w-full max-w-md flex items-center gap-2">
            <span className="text-[10px] opacity-60 w-8 text-right">{formatTime(currentTime)}</span>
            <div className="flex-1 h-1 bg-white/20 rounded-full relative">
              <div className="h-full bg-white rounded-full" style={{ width: `${(currentTime / activeTrack.duration) * 100}%` }} />
              <input
                type="range"
                min="0"
                max={activeTrack.duration}
                value={currentTime}
                onChange={(e) => setCurrentTime(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
            <span className="text-[10px] opacity-60 w-8">{formatTime(activeTrack.duration)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 w-32">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="opacity-60">
            <path d="M3 9v6h4l5 5V4L7 9H3z" />
          </svg>
          <div className="flex-1 h-1 bg-white/20 rounded-full relative">
            <div className="h-full bg-white rounded-full" style={{ width: `${volume}%` }} />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export { Music };
