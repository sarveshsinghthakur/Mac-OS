import { useState, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface MapPlace {
  id: string;
  name: string;
  category: string;
  x: number;
  y: number;
  rating: number;
  emoji: string;
}

const PLACES: MapPlace[] = [
  { id: 'p1', name: 'Golden Gate Bridge', category: 'Landmark', x: 12, y: 45, rating: 4.8, emoji: '🌉' },
  { id: 'p2', name: 'Alcatraz Island', category: 'Historical', x: 14, y: 42, rating: 4.6, emoji: '🏝️' },
  { id: 'p3', name: 'Fishermans Wharf', category: 'Food', x: 18, y: 40, rating: 4.5, emoji: '🦀' },
  { id: 'p4', name: 'Lombard Street', category: 'Landmark', x: 22, y: 38, rating: 4.4, emoji: '🛣️' },
  { id: 'p5', name: 'Golden Gate Park', category: 'Park', x: 15, y: 48, rating: 4.7, emoji: '🌳' },
  { id: 'p6', name: 'Coit Tower', category: 'Landmark', x: 24, y: 36, rating: 4.5, emoji: '🗼' },
  { id: 'p7', name: 'Palace of Fine Arts', category: 'Architecture', x: 18, y: 44, rating: 4.7, emoji: '🏛️' },
  { id: 'p8', name: 'Twin Peaks', category: 'Scenic', x: 30, y: 50, rating: 4.8, emoji: '⛰️' },
  { id: 'p9', name: 'Mission District', category: 'Neighborhood', x: 35, y: 48, rating: 4.5, emoji: '🌮' },
  { id: 'p10', name: 'Ferry Building', category: 'Food', x: 32, y: 40, rating: 4.6, emoji: '🚢' },
  { id: 'p11', name: 'Union Square', category: 'Shopping', x: 38, y: 42, rating: 4.4, emoji: '🛍️' },
  { id: 'p12', name: 'Chinatown', category: 'Neighborhood', x: 40, y: 38, rating: 4.5, emoji: '🏮' },
];

const CITIES = [
  { name: 'San Francisco', x: 25, y: 42 },
  { name: 'Oakland', x: 50, y: 45 },
  { name: 'Berkeley', x: 55, y: 38 },
  { name: 'San Jose', x: 75, y: 60 },
  { name: 'Palo Alto', x: 70, y: 52 },
  { name: 'Daly City', x: 18, y: 48 },
];

const Maps: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [selectedPlace, setSelectedPlace] = useState<MapPlace | null>(null);
  const [mapType, setMapType] = useState<'standard' | 'satellite' | 'transit'>('standard');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPlace(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredPlaces = search
    ? PLACES.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    : PLACES;

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className="flex-1 relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: mapType === 'satellite'
              ? 'radial-gradient(circle at 30% 30%, #2d4a1a 0%, #1a3a0d 25%, #0d2a08 60%, #1a1a2e 100%)'
              : mapType === 'transit'
              ? 'radial-gradient(circle at 30% 30%, #e8e4d8 0%, #d4ccb8 50%, #b8a888 100%)'
              : 'radial-gradient(circle at 30% 30%, #d4e8d4 0%, #b8d8c0 30%, #a8c8b0 60%, #88a898 100%)',
          }}
        >
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M 0 50 Q 25 45, 50 50 T 100 50" stroke={mapType === 'satellite' ? '#1a4a0d' : '#88c898'} strokeWidth="3" fill="none" opacity="0.5" />
            <path d="M 0 60 Q 30 55, 60 62 T 100 60" stroke={mapType === 'satellite' ? '#1a4a0d' : '#88c898'} strokeWidth="2" fill="none" opacity="0.4" />
            <path d="M 20 0 Q 22 30, 18 50 T 22 100" stroke={mapType === 'satellite' ? '#3a5a1d' : '#98d8a8'} strokeWidth="1" fill="none" opacity="0.4" />
            <path d="M 35 0 Q 38 25, 35 50 T 38 100" stroke={mapType === 'satellite' ? '#3a5a1d' : '#98d8a8'} strokeWidth="1" fill="none" opacity="0.4" />
            <path d="M 60 0 Q 62 25, 60 50 T 62 100" stroke={mapType === 'satellite' ? '#3a5a1d' : '#98d8a8'} strokeWidth="1" fill="none" opacity="0.4" />
            <path d="M 5 80 L 30 85 L 50 78 L 80 88 L 100 82" stroke={mapType === 'satellite' ? '#6a6a3a' : '#d4a868'} strokeWidth="2" fill="none" opacity="0.5" />
            <path d="M 0 25 L 25 30 L 45 22 L 70 32 L 100 25" stroke={mapType === 'satellite' ? '#6a6a3a' : '#d4a868'} strokeWidth="1.5" fill="none" opacity="0.5" />
            <rect x="35" y="20" width="20" height="15" fill={mapType === 'satellite' ? '#3a4a2d' : '#88a888'} opacity="0.3" />
            <rect x="60" y="55" width="15" height="10" fill={mapType === 'satellite' ? '#3a4a2d' : '#88a888'} opacity="0.3" />
            <rect x="10" y="55" width="10" height="8" fill={mapType === 'satellite' ? '#3a4a2d' : '#88a888'} opacity="0.3" />
          </svg>
        </div>

        {CITIES.map((city) => (
          <div
            key={city.name}
            className="absolute text-xs font-semibold opacity-50 pointer-events-none"
            style={{ left: `${city.x}%`, top: `${city.y}%`, transform: 'translate(-50%, -50%)' }}
          >
            {city.name}
          </div>
        ))}

        {filteredPlaces.map((place) => (
          <button
            key={place.id}
            onClick={() => setSelectedPlace(place)}
            className="absolute group"
            style={{ left: `${place.x}%`, top: `${place.y}%`, transform: 'translate(-50%, -100%)' }}
          >
            <div className="w-8 h-8 rounded-full bg-red-500 border-2 border-white shadow-lg flex items-center justify-center text-base group-hover:scale-125 transition-transform">
              {place.emoji}
            </div>
          </button>
        ))}

        <div className="absolute top-4 left-4 right-4 z-10 flex gap-2">
          <div className={cn('flex-1 flex items-center gap-2 px-3 h-9 rounded-lg shadow-lg', theme === 'dark' ? 'bg-[#2A2A2C]/95' : 'bg-white/95')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-60">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search a place or address"
              className="flex-1 bg-transparent outline-none text-sm"
            />
          </div>
        </div>

        <div className="absolute top-20 right-4 flex flex-col gap-1">
          {(['standard', 'satellite', 'transit'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setMapType(type)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium shadow-md transition-colors',
                mapType === type ? 'bg-blue-500 text-white' : theme === 'dark' ? 'bg-[#2A2A2C]/95 hover:bg-[#3A3A3C]' : 'bg-white/95 hover:bg-gray-50'
              )}
            >
              {type === 'standard' ? '🗺️' : type === 'satellite' ? '🛰️' : '🚇'} {type}
            </button>
          ))}
        </div>

        <div className="absolute bottom-4 right-4 flex flex-col gap-1">
          <button className={cn('w-9 h-9 rounded shadow-md flex items-center justify-center text-lg', theme === 'dark' ? 'bg-[#2A2A2C]/95' : 'bg-white/95')}>+</button>
          <button className={cn('w-9 h-9 rounded shadow-md flex items-center justify-center text-lg', theme === 'dark' ? 'bg-[#2A2A2C]/95' : 'bg-white/95')}>−</button>
          <button className={cn('w-9 h-9 rounded shadow-md flex items-center justify-center text-lg mt-2', theme === 'dark' ? 'bg-[#2A2A2C]/95' : 'bg-white/95')}>📍</button>
        </div>

        {selectedPlace && (
          <div className={cn('absolute bottom-4 left-4 right-4 max-w-sm rounded-xl shadow-2xl p-4 z-20', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center text-2xl flex-shrink-0">
                {selectedPlace.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{selectedPlace.name}</div>
                <div className="text-xs opacity-60">{selectedPlace.category}</div>
                <div className="text-xs mt-1">⭐ {selectedPlace.rating} • Open now</div>
              </div>
              <button onClick={() => setSelectedPlace(null)} className={cn('w-6 h-6 rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>×</button>
            </div>
            <div className="flex gap-2 mt-3">
              <button className="flex-1 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-md transition-colors">Directions</button>
              <button className={cn('flex-1 py-1.5 text-sm rounded-md transition-colors', theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-black/5 hover:bg-black/10')}>Save</button>
              <button className={cn('w-9 py-1.5 text-sm rounded-md transition-colors', theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-black/5 hover:bg-black/10')}>Share</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export { Maps };
