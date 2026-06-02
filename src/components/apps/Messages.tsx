import { useState, useEffect, useRef } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Message {
  id: string;
  text: string;
  from: 'me' | 'them';
  time: string;
  status?: 'sent' | 'delivered' | 'read';
}

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  messages: Message[];
}

const gradientFor = (id: string): string => {
  const colors = ['from-pink-400 to-rose-500', 'from-blue-400 to-indigo-500', 'from-green-400 to-emerald-500', 'from-yellow-400 to-orange-500', 'from-purple-400 to-violet-500', 'from-cyan-400 to-blue-500'];
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i)) % colors.length;
  return colors[hash];
};

const initialConversations: Conversation[] = [
  {
    id: 'c1', name: 'Alex Chen', avatar: 'AC', lastMessage: 'Sounds good!', time: '10:42 AM', unread: 2, online: true,
    messages: [
      { id: 'm1', text: 'Hey! Are you free for a quick call?', from: 'them', time: '10:30 AM' },
      { id: 'm2', text: 'Sure, give me 5 minutes', from: 'me', time: '10:32 AM', status: 'read' },
      { id: 'm3', text: 'Perfect, thanks!', from: 'them', time: '10:33 AM' },
      { id: 'm4', text: 'Sounds good!', from: 'them', time: '10:42 AM' },
    ]
  },
  {
    id: 'c2', name: 'Jordan Lee', avatar: 'JL', lastMessage: 'See you tomorrow!', time: '9:15 AM', unread: 0, online: false,
    messages: [
      { id: 'm5', text: 'Want to grab lunch?', from: 'them', time: '9:00 AM' },
      { id: 'm6', text: 'Can\'t today, but tomorrow works!', from: 'me', time: '9:10 AM', status: 'read' },
      { id: 'm7', text: 'See you tomorrow!', from: 'them', time: '9:15 AM' },
    ]
  },
  {
    id: 'c3', name: 'Mom', avatar: 'M', lastMessage: 'Love you ❤️', time: 'Yesterday', unread: 0, online: true,
    messages: [
      { id: 'm8', text: 'Hi sweetie!', from: 'them', time: 'Yesterday' },
      { id: 'm9', text: 'Hi mom!', from: 'me', time: 'Yesterday', status: 'read' },
      { id: 'm10', text: 'Love you ❤️', from: 'them', time: 'Yesterday' },
    ]
  },
  {
    id: 'c4', name: 'Work Group', avatar: 'WG', lastMessage: 'Thanks everyone!', time: '2:30 PM', unread: 5, online: true,
    messages: [
      { id: 'm11', text: 'Meeting at 3pm today', from: 'them', time: '2:00 PM' },
      { id: 'm12', text: 'Got it', from: 'me', time: '2:15 PM', status: 'delivered' },
      { id: 'm13', text: 'I\'ll be there', from: 'them', time: '2:20 PM' },
      { id: 'm14', text: 'Thanks everyone!', from: 'them', time: '2:30 PM' },
    ]
  },
];

const Messages: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState('c1');
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const active = conversations.find((c) => c.id === activeId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [active?.messages.length]);

  const sendMessage = () => {
    if (!newMessage.trim() || !active) return;
    const msg: Message = {
      id: `m-${Date.now()}`,
      text: newMessage,
      from: 'me',
      time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      status: 'sent',
    };
    setConversations(conversations.map((c) =>
      c.id === active.id
        ? { ...c, messages: [...c.messages, msg], lastMessage: newMessage, time: 'now' }
        : c
    ));
    setNewMessage('');
    setTimeout(() => {
      setConversations((prev) => prev.map((c) =>
        c.id === active.id
          ? { ...c, messages: c.messages.map((m) => m.id === msg.id ? { ...m, status: 'delivered' } : m) }
          : c
      ));
    }, 500);
  };

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-72 flex-shrink-0 border-r overflow-y-auto', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className="p-3">
          <div className={cn('flex items-center gap-2 px-2.5 h-7 rounded-md', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="text" placeholder="Search" className="flex-1 bg-transparent outline-none text-xs" />
          </div>
        </div>
        {conversations.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveId(c.id)}
            className={cn(
              'w-full flex items-center gap-3 p-3 transition-colors text-left',
              activeId === c.id
                ? theme === 'dark' ? 'bg-blue-500/30' : 'bg-blue-50'
                : (theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5')
            )}
          >
            <div className="relative">
              <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold bg-gradient-to-br', gradientFor(c.id))}>
                {c.avatar}
              </div>
              {c.online && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2" style={{ borderColor: theme === 'dark' ? '#1E1E20' : '#FFFFFF' }} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className={cn('text-sm truncate', c.unread > 0 && 'font-semibold')}>{c.name}</span>
                <span className="text-[10px] opacity-50">{c.time}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className={cn('text-xs truncate flex-1', c.unread > 0 ? 'opacity-100 font-medium' : 'opacity-60')}>{c.lastMessage}</span>
                {c.unread > 0 && (
                  <span className="bg-blue-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{c.unread}</span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        {active && (
          <>
            <div className={cn('h-14 flex items-center px-4 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
              <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold bg-gradient-to-br', gradientFor(active.id))}>
                {active.avatar}
              </div>
              <div className="ml-3 flex-1">
                <div className="font-semibold text-sm">{active.name}</div>
                <div className="text-[10px] opacity-60">{active.online ? 'Active now' : 'Offline'}</div>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {active.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn('flex', m.from === 'me' ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn(
                      'max-w-[70%] px-3 py-2 rounded-2xl text-sm',
                      m.from === 'me'
                        ? 'bg-blue-500 text-white rounded-br-sm'
                        : theme === 'dark' ? 'bg-white/10 rounded-bl-sm' : 'bg-black/5 rounded-bl-sm'
                    )}
                  >
                    <div>{m.text}</div>
                    <div className={cn('text-[10px] mt-0.5', m.from === 'me' ? 'text-white/70' : 'opacity-50')}>
                      {m.time}
                      {m.from === 'me' && m.status === 'sent' && ' · Sent'}
                      {m.from === 'me' && m.status === 'delivered' && ' · Delivered'}
                      {m.from === 'me' && m.status === 'read' && ' · Read'}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className={cn('p-3 border-t', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
              <div className={cn('flex items-center gap-2 px-3 h-9 rounded-full', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="iMessage"
                  className="flex-1 bg-transparent outline-none text-sm"
                />
                <button onClick={sendMessage} className="text-blue-500 font-semibold text-sm">Send</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export { Messages };
