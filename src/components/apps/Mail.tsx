import { useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Email {
  id: string;
  from: string;
  email: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  read: boolean;
  flagged: boolean;
  folder: 'inbox' | 'sent' | 'drafts' | 'junk' | 'trash';
  attachments?: { name: string; size: string }[];
}

const initialEmails: Email[] = [
  { id: 'e1', from: 'Apple', email: 'no-reply@apple.com', subject: 'Welcome to iCloud+', preview: 'Thank you for subscribing...', body: 'Thank you for subscribing to iCloud+. Your account is now active.\n\nWith iCloud+, you get:\n- 2TB of storage\n- Private Relay\n- Hide My Email\n- Custom Email Domain\n\nManage your subscription in System Settings.', time: '10:23 AM', read: false, flagged: true, folder: 'inbox' },
  { id: 'e2', from: 'GitHub', email: 'noreply@github.com', subject: '[macos-web] New pull request', preview: 'A new PR was opened...', body: 'A new pull request was opened in macos-web:\n\n#42 Fix window snapping bug\n\nAuthor: developer123\nBranch: fix-snap → main\nFiles changed: 3\n\nView it on GitHub.', time: '9:45 AM', read: false, flagged: false, folder: 'inbox' },
  { id: 'e3', from: 'Alex Chen', email: 'alex@example.com', subject: 'Coffee tomorrow?', preview: 'Hey! Are you free for coffee...', body: 'Hey!\n\nAre you free for coffee tomorrow morning? I want to discuss the new project.\n\nLet me know!\nAlex', time: 'Yesterday', read: true, flagged: false, folder: 'inbox' },
  { id: 'e4', from: 'LinkedIn', email: 'notifications@linkedin.com', subject: 'You have 3 new connections', preview: 'See who wants to connect...', body: 'You have 3 new connection requests this week.\n\nView your pending invitations on LinkedIn.', time: 'Yesterday', read: true, flagged: false, folder: 'inbox' },
  { id: 'e5', from: 'Jordan', email: 'jordan@example.com', subject: 'Weekend plans', preview: 'Want to go hiking...', body: 'Want to go hiking this weekend? The weather looks great!\n\nJordan', time: '2 days ago', read: true, flagged: true, folder: 'inbox' },
  { id: 'e6', from: 'Me', email: 'user@mac.com', subject: 'Project update', preview: 'Hi team, here is the latest...', body: 'Hi team,\n\nHere is the latest project update. We are on track to ship next month.\n\nBest,\nUser', time: '3 days ago', read: true, flagged: false, folder: 'sent' },
  { id: 'e7', from: 'Draft', email: '', subject: 'Meeting agenda', preview: '', body: 'Agenda for Monday:\n- Roadmap\n- Hiring\n- Reviews', time: '', read: true, flagged: false, folder: 'drafts' },
];

const Mail: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [emails] = useState(initialEmails);
  const [activeFolder, setActiveFolder] = useState<'inbox' | 'sent' | 'drafts' | 'junk' | 'trash'>('inbox');
  const [selectedId, setSelectedId] = useState<string | null>('e1');

  const folderEmails = emails.filter((e) => e.folder === activeFolder);
  const selected = emails.find((e) => e.id === selectedId);

  const folderIcons: Record<string, string> = {
    inbox: '📥',
    sent: '📤',
    drafts: '📝',
    junk: '⚠️',
    trash: '🗑️',
  };

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-48 flex-shrink-0 border-r flex flex-col p-2', theme === 'dark' ? 'border-white/5 bg-[#1E1E20]' : 'border-black/5 bg-[#FAFAFA]')}>
        <h2 className="text-sm font-semibold px-2 py-1 mb-1">Mailboxes</h2>
        {(['inbox', 'sent', 'drafts', 'junk', 'trash'] as const).map((f) => {
          const count = emails.filter((e) => e.folder === f && !e.read).length;
          return (
            <button
              key={f}
              onClick={() => setActiveFolder(f)}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors',
                activeFolder === f
                  ? 'bg-blue-500 text-white'
                  : (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')
              )}
            >
              <span>{folderIcons[f]}</span>
              <span className="flex-1 text-left capitalize">{f}</span>
              {count > 0 && (
                <span className={cn(
                  'text-xs px-1.5 rounded-full min-w-[20px] text-center',
                  activeFolder === f ? 'bg-white/20' : 'bg-blue-500 text-white'
                )}>{count}</span>
              )}
            </button>
          );
        })}
      </div>
      <div className={cn('w-80 flex-shrink-0 border-r overflow-y-auto', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className="p-3">
          <div className={cn('flex items-center gap-2 px-2.5 h-7 rounded-md', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search"
              className="flex-1 bg-transparent outline-none text-xs"
            />
          </div>
        </div>
        {folderEmails.length === 0 ? (
          <div className="text-center opacity-50 text-sm py-8">No messages</div>
        ) : (
          folderEmails.map((e) => (
            <button
              key={e.id}
              onClick={() => setSelectedId(e.id)}
              className={cn(
                'w-full text-left p-3 border-b transition-colors',
                selectedId === e.id
                  ? theme === 'dark' ? 'bg-blue-500/30' : 'bg-blue-50'
                  : (theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5'),
                theme === 'dark' ? 'border-white/5' : 'border-black/5'
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={cn('w-2 h-2 rounded-full', e.read ? 'bg-transparent' : 'bg-blue-500')} />
                <span className={cn('text-sm truncate flex-1', !e.read && 'font-semibold')}>{e.from}</span>
                {e.flagged && <span className="text-orange-500 text-xs">🚩</span>}
                <span className="text-[10px] opacity-50">{e.time}</span>
              </div>
              <div className={cn('text-xs', !e.read && 'font-semibold')}>{e.subject}</div>
              <div className="text-[11px] opacity-60 truncate mt-0.5">{e.preview}</div>
            </button>
          ))
        )}
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        {selected ? (
          <>
            <div className={cn('h-12 flex items-center px-4 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{selected.subject}</div>
              </div>
              <button className={cn('px-2 py-1 text-xs rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>Reply</button>
              <button className={cn('px-2 py-1 text-xs rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>Forward</button>
              <button className={cn('px-2 py-1 text-xs rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>🗑️</button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
                  {selected.from.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{selected.from}</div>
                  <div className="text-xs opacity-60">{selected.email}</div>
                </div>
                <div className="text-xs opacity-60">{selected.time}</div>
              </div>
              <pre className={cn('whitespace-pre-wrap font-sans text-sm', theme === 'dark' ? 'text-white/90' : 'text-gray-800')}>
                {selected.body}
              </pre>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center opacity-50 text-sm">
            Select a message
          </div>
        )}
      </div>
    </div>
  );
};

export { Mail };
