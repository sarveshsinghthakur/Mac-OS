import { useState, useMemo } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Photo {
  id: string;
  title: string;
  date: string;
  location: string;
  gradient: string;
  emoji: string;
}

const PHOTOS: Photo[] = [
  { id: 'p1', title: 'Sunset at the Beach', date: 'Today', location: 'Malibu, CA', gradient: 'from-orange-400 via-pink-500 to-purple-600', emoji: '🌅' },
  { id: 'p2', title: 'Mountain Trail', date: 'Yesterday', location: 'Yosemite', gradient: 'from-green-400 via-teal-500 to-blue-600', emoji: '⛰️' },
  { id: 'p3', title: 'City Lights', date: 'Last week', location: 'New York', gradient: 'from-indigo-600 via-purple-600 to-pink-500', emoji: '🌃' },
  { id: 'p4', title: 'Forest Path', date: 'Last week', location: 'Portland', gradient: 'from-green-600 via-emerald-500 to-lime-400', emoji: '🌲' },
  { id: 'p5', title: 'Desert Dunes', date: '2 weeks ago', location: 'Sahara', gradient: 'from-yellow-300 via-orange-400 to-red-500', emoji: '🏜️' },
  { id: 'p6', title: 'Ocean Waves', date: '2 weeks ago', location: 'Maui', gradient: 'from-cyan-400 via-blue-500 to-indigo-600', emoji: '🌊' },
  { id: 'p7', title: 'Northern Lights', date: '1 month ago', location: 'Iceland', gradient: 'from-green-300 via-cyan-400 to-purple-600', emoji: '✨' },
  { id: 'p8', title: 'Cherry Blossoms', date: '1 month ago', location: 'Kyoto', gradient: 'from-pink-300 via-rose-400 to-pink-600', emoji: '🌸' },
  { id: 'p9', title: 'Snowy Peaks', date: '2 months ago', location: 'Aspen', gradient: 'from-slate-200 via-blue-300 to-slate-500', emoji: '🏔️' },
  { id: 'p10', title: 'Tropical Reef', date: '2 months ago', location: 'Bali', gradient: 'from-teal-300 via-cyan-500 to-blue-700', emoji: '🐠' },
  { id: 'p11', title: 'Lavender Fields', date: '3 months ago', location: 'Provence', gradient: 'from-purple-300 via-violet-400 to-indigo-500', emoji: '💜' },
  { id: 'p12', title: 'Autumn Leaves', date: '3 months ago', location: 'Vermont', gradient: 'from-yellow-400 via-orange-500 to-red-600', emoji: '🍁' },
];

const ALBUMS = [
  { id: 'recents', name: 'Recents', count: 156, gradient: 'from-blue-400 to-purple-500' },
  { id: 'favorites', name: 'Favorites', count: 24, gradient: 'from-pink-400 to-red-500' },
  { id: 'people', name: 'People', count: 89, gradient: 'from-yellow-400 to-orange-500' },
  { id: 'places', name: 'Places', count: 47, gradient: 'from-green-400 to-teal-500' },
  { id: 'screenshots', name: 'Screenshots', count: 12, gradient: 'from-slate-400 to-slate-600' },
  { id: 'videos', name: 'Videos', count: 8, gradient: 'from-indigo-500 to-purple-600' },
];

const Photos: React.FC<{ windowId: string }> = () => {
  const theme = useSystemStore((s) => s.theme);
  const [view, setView] = useState<'library' | 'album' | 'photo'>('library');
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const albumPhotos = useMemo(() => {
    if (selectedAlbum === 'favorites') return PHOTOS.slice(0, 4);
    if (selectedAlbum === 'people') return PHOTOS.slice(2, 6);
    if (selectedAlbum === 'places') return PHOTOS.filter((p) => p.location);
    return PHOTOS;
  }, [selectedAlbum]);

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-52 flex-shrink-0 py-3 border-r', theme === 'dark' ? 'bg-[#2A2A2C]/40 border-white/5' : 'bg-[#F5F5F7]/80 border-black/5')}>
        <div className="px-4 mb-3">
          <h2 className="text-xs font-semibold opacity-60 uppercase tracking-wider">Library</h2>
        </div>
        {ALBUMS.map((album) => (
          <button
            key={album.id}
            onClick={() => { setSelectedAlbum(album.id); setView('album'); }}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-1.5 text-sm transition-colors',
              selectedAlbum === album.id && view === 'album'
                ? 'bg-blue-500 text-white'
                : theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
            )}
          >
            <div className={cn('w-7 h-7 rounded bg-gradient-to-br flex items-center justify-center text-xs', album.gradient)}>
              {album.id === 'videos' ? '▶' : '🖼️'}
            </div>
            <div className="flex-1 text-left">{album.name}</div>
            <div className="text-xs opacity-60">{album.count}</div>
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        {view === 'library' && (
          <div className="flex-1 overflow-y-auto p-6">
            <h1 className="text-3xl font-bold mb-6">Library</h1>
            <div className="grid grid-cols-3 gap-4">
              {ALBUMS.map((album) => (
                <button
                  key={album.id}
                  onClick={() => { setSelectedAlbum(album.id); setView('album'); }}
                  className={cn('aspect-square rounded-xl bg-gradient-to-br relative overflow-hidden group', album.gradient)}
                >
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                  <div className="absolute bottom-3 left-3 text-white text-left">
                    <div className="font-semibold">{album.name}</div>
                    <div className="text-xs opacity-90">{album.count}</div>
                  </div>
                </button>
              ))}
            </div>
            <h2 className="text-2xl font-bold mt-8 mb-4">Days</h2>
            <div className="grid grid-cols-4 gap-2">
              {PHOTOS.slice(0, 8).map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => { setSelectedPhoto(photo); setView('photo'); }}
                  className={cn('aspect-square rounded-lg bg-gradient-to-br flex items-center justify-center text-4xl', photo.gradient)}
                >
                  {photo.emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {view === 'album' && (
          <div className="flex-1 overflow-y-auto p-6">
            <h1 className="text-3xl font-bold mb-1 capitalize">{selectedAlbum}</h1>
            <p className="text-sm opacity-60 mb-6">{albumPhotos.length} photos</p>
            <div className="grid grid-cols-4 gap-2">
              {albumPhotos.map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => { setSelectedPhoto(photo); setView('photo'); }}
                  className={cn('aspect-square rounded-lg bg-gradient-to-br flex items-center justify-center text-4xl transition-transform hover:scale-105', photo.gradient)}
                >
                  {photo.emoji}
                </button>
              ))}
            </div>
          </div>
        )}

        {view === 'photo' && selectedPhoto && (
          <div className="flex-1 flex flex-col">
            <div className={cn('h-9 flex items-center px-3 gap-3 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
              <button onClick={() => setView('album')} className={cn('px-2 py-1 rounded text-xs', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>
                ← Back
              </button>
              <div className="text-sm font-semibold">{selectedPhoto.title}</div>
              <div className="flex-1" />
              <button className={cn('w-7 h-7 rounded flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>♡</button>
              <button className={cn('w-7 h-7 rounded flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>⤴</button>
              <button className={cn('w-7 h-7 rounded flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>⤵</button>
              <button className={cn('w-7 h-7 rounded flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>🗑</button>
            </div>
            <div className="flex-1 flex items-center justify-center p-6" style={{ background: theme === 'dark' ? '#0A0A0A' : '#F5F5F7' }}>
              <div className={cn('rounded-xl shadow-2xl flex items-center justify-center text-9xl w-[500px] h-[500px] bg-gradient-to-br', selectedPhoto.gradient)}>
                {selectedPhoto.emoji}
              </div>
            </div>
            <div className={cn('h-16 border-t px-6 flex items-center text-xs', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
              <div>
                <div className="font-semibold">{selectedPhoto.title}</div>
                <div className="opacity-60">{selectedPhoto.date} • {selectedPhoto.location}</div>
              </div>
              <div className="flex-1" />
              <div className="opacity-60">1 of {PHOTOS.length}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export { Photos };
