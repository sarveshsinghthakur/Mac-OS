import { useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { AppIcon } from '@/components/icons/AppIcon';
import { AppId } from '@/types';
import { cn } from '@/utils';

interface AppListing {
  id: AppId;
  name: string;
  developer: string;
  category: string;
  rating: number;
  price: string;
  size: string;
  version: string;
  description: string;
  gradient: string;
  icon: string;
  ageRating: string;
  languages: number;
}

const APPS: AppListing[] = [
  { id: 'safari', name: 'Safari', developer: 'Apple', category: 'Productivity', rating: 4.5, price: 'Free', size: '156 MB', version: '18.2', description: 'Browse the web with speed, simplicity, and strong privacy protections.', gradient: 'from-blue-400 to-blue-600', icon: 'safari', ageRating: '4+', languages: 33 },
  { id: 'mail', name: 'Mail', developer: 'Apple', category: 'Productivity', rating: 4.0, price: 'Free', size: '45 MB', version: '18.2', description: 'A clean, fast, and feature-rich email client.', gradient: 'from-blue-300 to-cyan-500', icon: 'mail', ageRating: '4+', languages: 33 },
  { id: 'messages', name: 'Messages', developer: 'Apple', category: 'Communication', rating: 4.6, price: 'Free', size: '38 MB', version: '18.2', description: 'Connect with friends and family through iMessage.', gradient: 'from-green-300 to-green-500', icon: 'messages', ageRating: '4+', languages: 33 },
  { id: 'music', name: 'Music', developer: 'Apple', category: 'Entertainment', rating: 4.7, price: 'Free', size: '230 MB', version: '1.0', description: 'Stream 100 million songs ad-free with Apple Music.', gradient: 'from-pink-400 to-red-500', icon: 'music', ageRating: '12+', languages: 33 },
  { id: 'photos', name: 'Photos', developer: 'Apple', category: 'Creativity', rating: 4.5, price: 'Free', size: '180 MB', version: '8.0', description: 'Your photos, organized and accessible across all your devices.', gradient: 'from-white via-gray-100 to-gray-200', icon: 'photos', ageRating: '4+', languages: 33 },
  { id: 'maps', name: 'Maps', developer: 'Apple', category: 'Navigation', rating: 4.2, price: 'Free', size: '120 MB', version: '3.0', description: 'Explore places with detailed maps, navigation, and Look Around.', gradient: 'from-green-300 to-emerald-500', icon: 'maps', ageRating: '4+', languages: 40 },
  { id: 'calendar', name: 'Calendar', developer: 'Apple', category: 'Productivity', rating: 4.3, price: 'Free', size: '24 MB', version: '18.2', description: 'Keep your schedule organized and never miss an event.', gradient: 'from-white to-red-500', icon: 'calendar', ageRating: '4+', languages: 33 },
  { id: 'notes', name: 'Notes', developer: 'Apple', category: 'Productivity', rating: 4.4, price: 'Free', size: '15 MB', version: '4.0', description: 'Capture quick thoughts or build detailed documents with rich formatting.', gradient: 'from-yellow-300 to-yellow-500', icon: 'notes', ageRating: '4+', languages: 33 },
  { id: 'reminders', name: 'Reminders', developer: 'Apple', category: 'Productivity', rating: 4.5, price: 'Free', size: '12 MB', version: '4.0', description: 'Stay on top of your to-dos with smart lists and Siri suggestions.', gradient: 'from-white to-blue-500', icon: 'reminders', ageRating: '4+', languages: 33 },
  { id: 'contacts', name: 'Contacts', developer: 'Apple', category: 'Productivity', rating: 4.0, price: 'Free', size: '18 MB', version: '18.2', description: 'Manage all your contacts in one place.', gradient: 'from-gray-300 to-gray-500', icon: 'contacts', ageRating: '4+', languages: 33 },
  { id: 'calculator', name: 'Calculator', developer: 'Apple', category: 'Utilities', rating: 4.2, price: 'Free', size: '5 MB', version: '1.0', description: 'Quick and simple calculations with advanced math functions.', gradient: 'from-orange-400 to-orange-600', icon: 'calculator', ageRating: '4+', languages: 33 },
  { id: 'terminal', name: 'Terminal', developer: 'Apple', category: 'Developer Tools', rating: 4.1, price: 'Free', size: '8 MB', version: '2.0', description: 'Access the command line on your Mac.', gradient: 'from-gray-700 to-gray-900', icon: 'terminal', ageRating: '4+', languages: 33 },
  { id: 'chess', name: 'Chess', developer: 'Apple', category: 'Games', rating: 4.6, price: 'Free', size: '32 MB', version: '4.0', description: 'Play chess online or offline with friends and AI opponents.', gradient: 'from-gray-700 to-black', icon: 'chess', ageRating: '4+', languages: 20 },
  { id: 'books', name: 'Books', developer: 'Apple', category: 'Entertainment', rating: 4.5, price: 'Free', size: '95 MB', version: '5.0', description: 'Discover, read, and listen to your favorite books and audiobooks.', gradient: 'from-orange-400 to-pink-500', icon: 'books', ageRating: '12+', languages: 50 },
  { id: 'podcasts', name: 'Podcasts', developer: 'Apple', category: 'Entertainment', rating: 4.5, price: 'Free', size: '65 MB', version: '3.0', description: 'Discover and play millions of free podcasts on any topic.', gradient: 'from-purple-400 to-pink-500', icon: 'podcasts', ageRating: '12+', languages: 40 },
  { id: 'facetime', name: 'FaceTime', developer: 'Apple', category: 'Communication', rating: 4.6, price: 'Free', size: '40 MB', version: '18.2', description: 'Make video and audio calls to friends and family.', gradient: 'from-green-400 to-green-600', icon: 'facetime', ageRating: '4+', languages: 33 },
  { id: 'voice-memos', name: 'Voice Memos', developer: 'Apple', category: 'Productivity', rating: 4.4, price: 'Free', size: '20 MB', version: '2.0', description: 'Record and play back voice memos, lectures, and more.', gradient: 'from-gray-700 via-red-500 to-gray-700', icon: 'voicememos', ageRating: '4+', languages: 33 },
];

const FEATURED_BANNER = {
  title: 'Apps for everything',
  subtitle: 'Discover the best apps for Mac, handpicked by Apple editors.',
  gradient: 'from-blue-500 via-purple-500 to-pink-500',
};

const AppStore: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const openWindow = useWindowStore((s) => s.openWindow);
  const [selected, setSelected] = useState<AppListing | null>(null);
  const [tab, setTab] = useState<'discover' | 'apps' | 'updates' | 'search'>('discover');

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-52 flex-shrink-0 py-3 border-r', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        {([
          ['discover', '🧭', 'Discover'],
          ['apps', '📱', 'Apps'],
          ['updates', '🔄', 'Updates'],
          ['search', '🔍', 'Search'],
        ] as const).map(([key, icon, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              'w-full flex items-center gap-2 px-4 py-1.5 text-sm transition-colors',
              tab === key
                ? 'bg-blue-500 text-white'
                : theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
            )}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </button>
        ))}
        <div className="px-4 mt-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider opacity-50 mb-2">Categories</div>
          {['Productivity', 'Creativity', 'Games', 'Entertainment', 'Education', 'Developer Tools'].map((cat) => (
            <button
              key={cat}
              className={cn('block w-full text-left px-2 py-1 text-xs rounded transition-colors', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <div className={cn('h-9 flex items-center px-3 gap-2 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <div className={cn('flex-1 flex items-center gap-2 px-3 h-7 rounded-md', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="text" placeholder="Search the App Store" className="flex-1 bg-transparent outline-none text-xs" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className={cn('rounded-2xl p-8 mb-6 bg-gradient-to-br text-white relative overflow-hidden', FEATURED_BANNER.gradient)}>
            <h1 className="text-3xl font-bold mb-2">{FEATURED_BANNER.title}</h1>
            <p className="text-sm opacity-90 max-w-md">{FEATURED_BANNER.subtitle}</p>
          </div>

          <h2 className="text-xl font-semibold mb-3">Popular Apps</h2>
          <div className="grid grid-cols-4 gap-3 mb-6">
            {APPS.slice(0, 8).map((app) => (
              <button
                key={app.id}
                onClick={() => setSelected(app)}
                className={cn('text-left p-3 rounded-xl transition-colors', theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5')}
              >
                <AppIcon appId={app.id} size={64} shadow />
                <div className="mt-2 font-semibold text-sm truncate">{app.name}</div>
                <div className="text-xs opacity-60 truncate">{app.category}</div>
                <button
                  onClick={(e) => { e.stopPropagation(); openWindow(app.id); }}
                  className="mt-1 px-3 py-0.5 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-full"
                >
                  Open
                </button>
              </button>
            ))}
          </div>

          <h2 className="text-xl font-semibold mb-3">New & Updated</h2>
          <div className="grid grid-cols-2 gap-3">
            {APPS.slice(8).map((app) => (
              <button
                key={app.id}
                onClick={() => setSelected(app)}
                className={cn('text-left p-3 rounded-xl flex gap-3 items-center transition-colors', theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5')}
              >
                <AppIcon appId={app.id} size={56} shadow />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{app.name}</div>
                  <div className="text-xs opacity-60 truncate">{app.category}</div>
                  <div className="text-[10px] opacity-50 mt-0.5">v{app.version} · {app.size}</div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); openWindow(app.id); }}
                  className="px-3 py-0.5 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-full"
                >
                  Open
                </button>
              </button>
            ))}
          </div>
        </div>
      </div>

      {selected && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setSelected(null)}>
          <div
            className={cn('w-[600px] max-h-[80vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col', theme === 'dark' ? 'bg-[#2A2A2C] text-white' : 'bg-white text-gray-900')}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={cn('p-6 bg-gradient-to-br text-white', selected.gradient)}>
              <div className="flex items-center gap-4">
                <AppIcon appId={selected.id} size={100} shadow />
                <div>
                  <h2 className="text-2xl font-bold">{selected.name}</h2>
                  <p className="text-sm opacity-90">{selected.developer}</p>
                  <div className="text-xs opacity-80 mt-1">{selected.ageRating} · {selected.languages} languages</div>
                </div>
              </div>
            </div>
            <div className="p-5 flex-1 overflow-y-auto">
              <div className="flex items-center gap-3 mb-4">
                <button
                  onClick={() => openWindow(selected.id)}
                  className="px-5 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-full font-semibold transition-colors"
                >
                  Open
                </button>
                <div className="flex-1 text-right">
                  <div className="text-xs opacity-60">{selected.price}</div>
                </div>
              </div>
              <p className="text-sm mb-4">{selected.description}</p>
              <div className={cn('grid grid-cols-3 gap-3 p-3 rounded-lg text-xs', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}>
                <div>
                  <div className="opacity-50 text-[10px] uppercase">Rating</div>
                  <div className="font-semibold">⭐ {selected.rating}</div>
                </div>
                <div>
                  <div className="opacity-50 text-[10px] uppercase">Size</div>
                  <div className="font-semibold">{selected.size}</div>
                </div>
                <div>
                  <div className="opacity-50 text-[10px] uppercase">Version</div>
                  <div className="font-semibold">{selected.version}</div>
                </div>
              </div>
            </div>
            <div className={cn('p-3 border-t flex justify-end', theme === 'dark' ? 'border-white/10' : 'border-black/10')}>
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { AppStore };
