import { useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Reminder {
  id: string;
  title: string;
  completed: boolean;
  date?: string;
  priority: 'low' | 'medium' | 'high';
  list: string;
  notes?: string;
}

const STORAGE_KEY = 'macos-reminders';

const Reminders: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
    return [
      { id: 'r1', title: 'Review pull request', completed: false, priority: 'high', list: 'Work', date: new Date().toISOString().split('T')[0] },
      { id: 'r2', title: 'Call dentist', completed: false, priority: 'medium', list: 'Personal' },
      { id: 'r3', title: 'Buy groceries', completed: true, priority: 'low', list: 'Shopping' },
      { id: 'r4', title: 'Finish quarterly report', completed: false, priority: 'high', list: 'Work', date: new Date(Date.now() + 86400000).toISOString().split('T')[0] },
      { id: 'r5', title: 'Read 30 pages', completed: false, priority: 'low', list: 'Personal' },
    ];
  });
  const [activeList, setActiveList] = useState('Today');
  const [newTitle, setNewTitle] = useState('');

  const lists = ['Today', 'Scheduled', 'All', 'Flagged', 'Work', 'Personal', 'Shopping'];

  const filtered = reminders.filter((r) => {
    if (activeList === 'Today') return r.date === new Date().toISOString().split('T')[0];
    if (activeList === 'Scheduled') return !!r.date;
    if (activeList === 'All') return true;
    if (activeList === 'Flagged') return r.priority === 'high';
    return r.list === activeList;
  });

  const addReminder = () => {
    if (!newTitle.trim()) return;
    setReminders([
      ...reminders,
      { id: `r-${Date.now()}`, title: newTitle, completed: false, priority: 'low', list: activeList === 'Today' || activeList === 'All' || activeList === 'Scheduled' || activeList === 'Flagged' ? 'Personal' : activeList },
    ]);
    setNewTitle('');
  };

  const toggle = (id: string) => {
    setReminders(reminders.map((r) => r.id === id ? { ...r, completed: !r.completed } : r));
  };

  const remove = (id: string) => {
    setReminders(reminders.filter((r) => r.id !== id));
  };

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-56 flex-shrink-0 border-r flex flex-col p-3', theme === 'dark' ? 'border-white/5 bg-[#1E1E20]' : 'border-black/5 bg-[#FAFAFA]')}>
        <h2 className="text-lg font-semibold mb-3 px-2">Reminders</h2>
        {lists.map((l) => {
          const count = reminders.filter((r) => {
            if (l === 'Today') return r.date === new Date().toISOString().split('T')[0] && !r.completed;
            if (l === 'Scheduled') return !!r.date && !r.completed;
            if (l === 'All') return !r.completed;
            if (l === 'Flagged') return r.priority === 'high' && !r.completed;
            return r.list === l && !r.completed;
          }).length;
          return (
            <button
              key={l}
              onClick={() => setActiveList(l)}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors',
                activeList === l ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')
              )}
            >
              <span className="w-4 h-4 flex items-center justify-center text-xs">
                {l === 'Today' && '📅'}
                {l === 'Scheduled' && '⏰'}
                {l === 'All' && '📋'}
                {l === 'Flagged' && '🚩'}
                {['Work', 'Personal', 'Shopping'].includes(l) && '📁'}
              </span>
              <span className="flex-1 text-left">{l}</span>
              {count > 0 && <span className={cn('text-xs', activeList === l ? 'text-white/80' : 'opacity-50')}>{count}</span>}
            </button>
          );
        })}
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <div className={cn('h-12 flex items-center px-4 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <h1 className="text-xl font-semibold">{activeList}</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          {filtered.length === 0 ? (
            <div className="text-center opacity-50 text-sm py-12">No reminders</div>
          ) : (
            filtered.map((r) => (
              <div
                key={r.id}
                className={cn(
                  'group flex items-center gap-3 p-2 rounded',
                  theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5'
                )}
              >
                <button
                  onClick={() => toggle(r.id)}
                  className={cn(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors',
                    r.completed ? 'bg-blue-500 border-blue-500' : (r.priority === 'high' ? 'border-red-500' : 'border-gray-400')
                  )}
                >
                  {r.completed && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={cn('text-sm', r.completed && 'line-through opacity-50')}>
                    {r.title}
                  </div>
                  {r.date && (
                    <div className="text-[10px] opacity-50 mt-0.5">{r.date}</div>
                  )}
                </div>
                {r.priority === 'high' && <span className="text-red-500 text-xs">🚩</span>}
                <button
                  onClick={() => remove(r.id)}
                  className="opacity-0 group-hover:opacity-100 text-xs opacity-50 hover:opacity-100"
                >×</button>
              </div>
            ))
          )}
        </div>
        <div className={cn('p-3 border-t', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <div className="flex items-center gap-2">
            <button className="w-5 h-5 rounded-full border-2 border-gray-400" />
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addReminder()}
              placeholder="New Reminder"
              className="flex-1 bg-transparent outline-none text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export { Reminders };
