import { useEffect, useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { FileSystem, useFileSystem } from '@/services/fileSystem';
import { cn } from '@/utils';

interface Note {
  id: string;
  title: string;
  content: string;
  folder: string;
  modifiedAt: number;
  pinned: boolean;
  color: string;
}

const STORAGE_KEY = 'macos-notes';

const NOTE_COLORS = ['#FFFFFF', '#FFD966', '#FFCC99', '#FF9999', '#CC99FF', '#99CCFF', '#99FFCC'];

const Notes: React.FC<{ windowId: string }> = () => {
  const theme = useSystemStore((s) => s.theme);
  const [notes, setNotes] = useState<Note[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
    return [
      { id: 'n1', title: 'Welcome to Notes', content: 'Welcome to Notes!\n\nThis is a fully functional note-taking app. Click any note to view it, or create a new one.\n\nFeatures:\n- Rich text editing\n- Auto-save\n- Folders\n- Pinning\n- Color coding\n- Search', folder: 'Notes', modifiedAt: Date.now(), pinned: true, color: '#FFFFFF' },
      { id: 'n2', title: 'Shopping List', content: '- Milk\n- Bread\n- Eggs\n- Cheese\n- Apples', folder: 'Notes', modifiedAt: Date.now() - 86400000, pinned: false, color: '#FFD966' },
      { id: 'n3', title: 'Meeting Notes', content: 'Discussed Q4 goals:\n- Revenue target\n- New product launch\n- Hiring plan', folder: 'Work', modifiedAt: Date.now() - 172800000, pinned: false, color: '#99CCFF' },
      { id: 'n4', title: 'Recipe Ideas', content: 'Pasta carbonara\nChocolate cake\nThai curry', folder: 'Personal', modifiedAt: Date.now() - 259200000, pinned: false, color: '#FFCC99' },
    ];
  });
  const [activeId, setActiveId] = useState<string>(notes[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('All');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const filtered = notes.filter((n) => {
    if (folder !== 'All' && n.folder !== folder) return false;
    if (search && !n.title.toLowerCase().includes(search.toLowerCase()) && !n.content.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.modifiedAt - a.modifiedAt);

  const active = notes.find((n) => n.id === activeId);

  const updateNote = (id: string, content: string) => {
    setNotes(notes.map((n) => n.id === id ? { ...n, content, modifiedAt: Date.now() } : n));
  };

  const createNote = () => {
    const newNote: Note = {
      id: `n-${Date.now()}`,
      title: 'New Note',
      content: '',
      folder: 'Notes',
      modifiedAt: Date.now(),
      pinned: false,
      color: '#FFFFFF',
    };
    setNotes([newNote, ...notes]);
    setActiveId(newNote.id);
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
    if (activeId === id) setActiveId(notes[0]?.id ?? '');
  };

  const folders = ['All', ...Array.from(new Set(notes.map((n) => n.folder)))];

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-[#FAFAFA] text-gray-900')}>
      <div className={cn('w-64 flex-shrink-0 border-r flex flex-col', theme === 'dark' ? 'border-white/5 bg-[#1E1E20]' : 'border-black/5 bg-white')}>
        <div className="p-3">
          <div className={cn('flex items-center gap-2 px-2.5 h-7 rounded-md mb-2', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-xs"
            />
          </div>
          <button
            onClick={createNote}
            className="w-full h-8 rounded-md bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-medium transition-colors flex items-center justify-center gap-1"
          >
            <span>✎</span> New Note
          </button>
        </div>
        <div className="px-3 pb-2">
          <div className="text-xs font-semibold mb-1 px-1 opacity-60">Folders</div>
          {folders.map((f) => (
            <button
              key={f}
              onClick={() => setFolder(f)}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-1 rounded text-xs transition-colors',
                folder === f ? 'bg-yellow-500 text-white' : (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')
              )}
            >
              <span>📁</span>
              <span className="flex-1 text-left">{f}</span>
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto px-1">
          {filtered.map((note) => (
            <button
              key={note.id}
              onClick={() => setActiveId(note.id)}
              className={cn(
                'w-full text-left p-2 rounded mb-1 transition-colors',
                activeId === note.id
                  ? theme === 'dark' ? 'bg-yellow-500/30' : 'bg-yellow-100'
                  : (theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5')
              )}
            >
              <div className="flex items-center gap-1">
                {note.pinned && <span className="text-xs">📌</span>}
                <div className="text-xs font-semibold truncate flex-1">{note.title}</div>
              </div>
              <div className="text-[10px] opacity-50 mt-0.5 line-clamp-2">
                {note.content.split('\n')[0] || 'No content'}
              </div>
              <div className="text-[10px] opacity-50 mt-1">
                {new Date(note.modifiedAt).toLocaleDateString()}
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        {active ? (
          <>
            <div className={cn('h-9 flex items-center px-3 gap-2 border-b text-xs', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
              <input
                value={active.title}
                onChange={(e) => setNotes(notes.map((n) => n.id === active.id ? { ...n, title: e.target.value, modifiedAt: Date.now() } : n))}
                className="bg-transparent outline-none font-semibold flex-1 min-w-0"
              />
              <button
                onClick={() => setNotes(notes.map((n) => n.id === active.id ? { ...n, pinned: !n.pinned } : n))}
                className={cn('w-6 h-6 rounded', active.pinned ? 'text-yellow-500' : 'opacity-50 hover:opacity-100')}
              >📌</button>
              <button
                onClick={() => deleteNote(active.id)}
                className="opacity-50 hover:opacity-100 hover:text-red-500"
              >🗑️</button>
              <div className="flex items-center gap-1">
                {NOTE_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNotes(notes.map((n) => n.id === active.id ? { ...n, color: c } : n))}
                    className={cn('w-4 h-4 rounded-full border-2', active.color === c ? 'border-blue-500' : 'border-transparent')}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <textarea
              value={active.content}
              onChange={(e) => updateNote(active.id, e.target.value)}
              className="flex-1 p-8 outline-none resize-none"
              style={{ backgroundColor: active.color }}
              placeholder="Start writing..."
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center opacity-50 text-sm">
            Select or create a note
          </div>
        )}
      </div>
    </div>
  );
};

export { Notes };
