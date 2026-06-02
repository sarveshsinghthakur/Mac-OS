import { useState, useRef, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Contact {
  id: string;
  name: string;
  initials: string;
  color: string;
  recent: boolean;
}

const CONTACTS: Contact[] = [
  { id: '1', name: 'John Appleseed', initials: 'JA', color: 'from-blue-400 to-blue-600', recent: true },
  { id: '2', name: 'Jane Smith', initials: 'JS', color: 'from-pink-400 to-pink-600', recent: true },
  { id: '3', name: 'Bob Johnson', initials: 'BJ', color: 'from-green-400 to-green-600', recent: false },
  { id: '4', name: 'Alice Williams', initials: 'AW', color: 'from-purple-400 to-purple-600', recent: true },
  { id: '5', name: 'Charlie Brown', initials: 'CB', color: 'from-orange-400 to-orange-600', recent: false },
  { id: '6', name: 'Diana Prince', initials: 'DP', color: 'from-red-400 to-red-600', recent: true },
  { id: '7', name: 'Edward Norton', initials: 'EN', color: 'from-teal-400 to-teal-600', recent: false },
  { id: '8', name: 'Fiona Apple', initials: 'FA', color: 'from-indigo-400 to-indigo-600', recent: false },
];

const FaceTime: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [view, setView] = useState<'home' | 'call' | 'incoming'>('home');
  const [calling, setCalling] = useState<Contact | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [video, setVideo] = useState(true);
  const callTimerRef = useRef<number | null>(null);
  const [search, setSearch] = useState('');

  const startCall = (contact: Contact) => {
    setCalling(contact);
    setView('call');
    setCallDuration(0);
  };

  const endCall = () => {
    setView('home');
    setCalling(null);
    setCallDuration(0);
    if (callTimerRef.current) clearInterval(callTimerRef.current);
  };

  useEffect(() => {
    if (view === 'call' && calling) {
      callTimerRef.current = window.setInterval(() => {
        setCallDuration((d) => d + 1);
      }, 1000);
    }
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, [view, calling]);

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const filtered = CONTACTS.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  if (view === 'call' && calling) {
    return (
      <div className="w-full h-full relative overflow-hidden bg-black flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-green-900 via-teal-900 to-blue-900">
          {video && (
            <div className="w-full h-full flex items-center justify-center text-9xl">
              <div className={cn('w-64 h-64 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-7xl font-semibold', calling.color)}>
                {calling.initials}
              </div>
            </div>
          )}
          {!video && (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center text-white">
                <div className="text-6xl mb-2 opacity-50">📷</div>
                <div className="text-sm opacity-70">Camera off</div>
              </div>
            </div>
          )}
        </div>

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white">
          <div className="text-sm font-semibold">{calling.name}</div>
          <div className="text-xs opacity-70">{formatDuration(callDuration)}</div>
        </div>

        <div className="absolute top-4 right-4 w-32 h-40 rounded-lg bg-gradient-to-br from-yellow-500 to-red-600 flex items-center justify-center text-white text-3xl border-2 border-white/30">
          😊
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 flex items-center justify-center gap-4">
          <button
            onClick={() => setMuted(!muted)}
            className={cn('w-14 h-14 rounded-full flex items-center justify-center text-white text-xl', muted ? 'bg-white text-black' : 'bg-white/20 backdrop-blur-md')}
          >
            {muted ? '🔇' : '🎙️'}
          </button>
          <button
            onClick={endCall}
            className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-white text-2xl"
          >📞</button>
          <button
            onClick={() => setVideo(!video)}
            className={cn('w-14 h-14 rounded-full flex items-center justify-center text-white text-xl', !video ? 'bg-white text-black' : 'bg-white/20 backdrop-blur-md')}
          >
            {video ? '📹' : '🎬'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('h-9 flex items-center px-3 gap-2 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className={cn('flex-1 flex items-center gap-2 px-3 h-7 rounded-md max-w-xs', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts"
            className="flex-1 bg-transparent outline-none text-xs"
          />
        </div>
        <div className="flex-1" />
        <button className={cn('w-7 h-7 rounded flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>📹</button>
        <button className={cn('w-7 h-7 rounded flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>✉</button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">FaceTime</h1>
          <p className="text-sm opacity-60">Connect with your contacts through video and audio calls.</p>
        </div>

        <h2 className="text-lg font-semibold mb-3">Create Link</h2>
        <button className="w-full p-3 mb-6 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
          📹 Create FaceTime Link
        </button>

        <h2 className="text-lg font-semibold mb-3">Recents</h2>
        <div className="grid grid-cols-4 gap-3 mb-6">
          {CONTACTS.filter((c) => c.recent).map((contact) => (
            <button
              key={contact.id}
              onClick={() => startCall(contact)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className={cn('w-14 h-14 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-xl font-semibold group-hover:scale-105 transition-transform', contact.color)}>
                {contact.initials}
              </div>
              <div className="text-xs truncate w-full text-center">{contact.name}</div>
              <div className="text-[10px] text-green-500">📹 Video</div>
            </button>
          ))}
        </div>

        <h2 className="text-lg font-semibold mb-3">All Contacts</h2>
        <div className="grid grid-cols-4 gap-3">
          {filtered.map((contact) => (
            <button
              key={contact.id}
              onClick={() => startCall(contact)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className={cn('w-14 h-14 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-xl font-semibold group-hover:scale-105 transition-transform', contact.color)}>
                {contact.initials}
              </div>
              <div className="text-xs truncate w-full text-center">{contact.name}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export { FaceTime };
