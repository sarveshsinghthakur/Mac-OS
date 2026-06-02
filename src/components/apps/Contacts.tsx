import { useState, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Contact {
  id: string;
  name: string;
  initials: string;
  color: string;
  phone: string;
  email: string;
  address: string;
  company: string;
  notes: string;
  favorite: boolean;
}

const SEED_CONTACTS: Contact[] = [
  { id: 'c1', name: 'John Appleseed', initials: 'JA', color: 'from-blue-400 to-blue-600', phone: '+1 (555) 123-4567', email: 'john@apple.com', address: '1 Apple Park Way, Cupertino, CA', company: 'Apple Inc.', notes: 'Met at WWDC', favorite: true },
  { id: 'c2', name: 'Jane Smith', initials: 'JS', color: 'from-pink-400 to-pink-600', phone: '+1 (555) 234-5678', email: 'jane@example.com', address: '123 Main St, San Francisco, CA', company: 'Design Co.', notes: 'Coffee next Tuesday', favorite: false },
  { id: 'c3', name: 'Bob Johnson', initials: 'BJ', color: 'from-green-400 to-green-600', phone: '+1 (555) 345-6789', email: 'bob@example.com', address: '456 Oak Ave, Berkeley, CA', company: 'Tech Startup', notes: '', favorite: true },
  { id: 'c4', name: 'Alice Williams', initials: 'AW', color: 'from-purple-400 to-purple-600', phone: '+1 (555) 456-7890', email: 'alice@example.com', address: '789 Pine St, Palo Alto, CA', company: 'Stanford University', notes: 'Conference speaker', favorite: false },
  { id: 'c5', name: 'Charlie Brown', initials: 'CB', color: 'from-orange-400 to-orange-600', phone: '+1 (555) 567-8901', email: 'charlie@example.com', address: '321 Elm St, San Jose, CA', company: 'Freelance', notes: 'Photography portfolio', favorite: false },
  { id: 'c6', name: 'Diana Prince', initials: 'DP', color: 'from-red-400 to-red-600', phone: '+1 (555) 678-9012', email: 'diana@example.com', address: '654 Maple Dr, Mountain View, CA', company: 'Google', notes: '', favorite: true },
  { id: 'c7', name: 'Edward Norton', initials: 'EN', color: 'from-teal-400 to-teal-600', phone: '+1 (555) 789-0123', email: 'edward@example.com', address: '987 Cedar Ln, Sunnyvale, CA', company: 'Independent', notes: 'Old friend from college', favorite: false },
  { id: 'c8', name: 'Fiona Apple', initials: 'FA', color: 'from-indigo-400 to-indigo-600', phone: '+1 (555) 890-1234', email: 'fiona@example.com', address: '147 Birch Way, Cupertino, CA', company: 'Music Producer', notes: '', favorite: false },
];

const STORAGE_KEY = 'macos-contacts-v1';

const Contacts: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : SEED_CONTACTS;
  });
  const [selectedId, setSelectedId] = useState<string | null>(contacts[0]?.id ?? null);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  }, [contacts]);

  const selected = contacts.find((c) => c.id === selectedId) ?? null;

  const filtered = contacts
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()) || c.company.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  const grouped = filtered.reduce<Record<string, Contact[]>>((acc, c) => {
    const letter = c.name[0].toUpperCase();
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(c);
    return acc;
  }, {});

  const updateContact = (id: string, patch: Partial<Contact>) => {
    setContacts((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const addContact = () => {
    const newContact: Contact = {
      id: `c-${Date.now()}`,
      name: 'New Contact',
      initials: 'NC',
      color: 'from-slate-400 to-slate-600',
      phone: '',
      email: '',
      address: '',
      company: '',
      notes: '',
      favorite: false,
    };
    setContacts((cs) => [...cs, newContact]);
    setSelectedId(newContact.id);
    setEditing(true);
  };

  const deleteContact = (id: string) => {
    setContacts((cs) => cs.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(contacts[0]?.id ?? null);
  };

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-72 flex-shrink-0 border-r flex flex-col', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className={cn('h-10 flex items-center px-3 border-b gap-2', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <div className={cn('flex-1 flex items-center gap-1.5 px-2 h-7 rounded-md', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent outline-none text-xs"
            />
          </div>
          <button
            onClick={addContact}
            className="w-7 h-7 rounded flex items-center justify-center bg-blue-500 text-white text-base hover:bg-blue-600"
            title="New Contact"
          >+</button>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {Object.keys(grouped).sort().map((letter) => (
            <div key={letter}>
              <div className={cn('px-4 py-1 text-xs font-semibold', theme === 'dark' ? 'text-white/40' : 'text-gray-500')}>
                {letter}
              </div>
              {grouped[letter].map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => { setSelectedId(contact.id); setEditing(false); }}
                  className={cn(
                    'w-full flex items-center gap-2 px-3 py-1.5 text-sm transition-colors',
                    selectedId === contact.id
                      ? 'bg-blue-500 text-white'
                      : theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
                  )}
                >
                  <div className={cn('w-7 h-7 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-xs font-semibold flex-shrink-0', contact.color)}>
                    {contact.initials}
                  </div>
                  <div className="flex-1 text-left truncate">{contact.name}</div>
                  {contact.favorite && <span className="text-xs">⭐</span>}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className={cn('h-7 border-t px-3 flex items-center text-[10px]', theme === 'dark' ? 'border-white/5 text-white/50' : 'border-black/5 text-gray-500')}>
          {contacts.length} contacts
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        {selected ? (
          <>
            <div className={cn('h-9 flex items-center px-3 gap-2 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
              <button onClick={() => setEditing(!editing)} className={cn('px-2 py-1 rounded text-xs', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>
                {editing ? 'Done' : 'Edit'}
              </button>
              <button onClick={() => updateContact(selected.id, { favorite: !selected.favorite })} className={cn('px-2 py-1 rounded text-xs', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>
                {selected.favorite ? '★ Unfavorite' : '☆ Favorite'}
              </button>
              <div className="flex-1" />
              <button onClick={() => deleteContact(selected.id)} className="px-2 py-1 rounded text-xs text-red-500 hover:bg-red-500/10">
                Delete
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex flex-col items-center mb-6">
                <div className={cn('w-32 h-32 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-4xl font-semibold mb-3', selected.color)}>
                  {selected.initials}
                </div>
                {editing ? (
                  <input
                    type="text"
                    value={selected.name}
                    onChange={(e) => updateContact(selected.id, { name: e.target.value, initials: e.target.value.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() })}
                    className={cn('text-2xl font-semibold text-center bg-transparent border-b outline-none', theme === 'dark' ? 'border-white/20' : 'border-black/20')}
                  />
                ) : (
                  <h1 className="text-2xl font-semibold">{selected.name}</h1>
                )}
                {selected.company && <p className="text-sm opacity-60 mt-1">{selected.company}</p>}
              </div>

              <div className="max-w-md mx-auto space-y-4">
                <Field label="phone" value={selected.phone} editing={editing} onChange={(v) => updateContact(selected.id, { phone: v })} theme={theme} />
                <Field label="email" value={selected.email} editing={editing} onChange={(v) => updateContact(selected.id, { email: v })} theme={theme} />
                <Field label="address" value={selected.address} editing={editing} onChange={(v) => updateContact(selected.id, { address: v })} theme={theme} />
                <Field label="company" value={selected.company} editing={editing} onChange={(v) => updateContact(selected.id, { company: v })} theme={theme} />
                <Field label="notes" value={selected.notes} editing={editing} onChange={(v) => updateContact(selected.id, { notes: v })} theme={theme} multiline />
              </div>

              <div className="max-w-md mx-auto mt-6 flex gap-2 justify-center">
                <button className="w-12 h-12 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-lg flex items-center justify-center transition-colors" title="Message">💬</button>
                <button className="w-12 h-12 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-lg flex items-center justify-center transition-colors" title="Call">📞</button>
                <button className="w-12 h-12 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-lg flex items-center justify-center transition-colors" title="Video">📹</button>
                <button className="w-12 h-12 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-lg flex items-center justify-center transition-colors" title="Email">✉</button>
                <button className="w-12 h-12 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-lg flex items-center justify-center transition-colors" title="Share">↗</button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center opacity-50">
            <div className="text-center">
              <div className="text-6xl mb-2">👤</div>
              <div className="text-sm">Select a contact</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const Field: React.FC<{ label: string; value: string; editing: boolean; onChange: (v: string) => void; theme: 'light' | 'dark'; multiline?: boolean }> = ({ label, value, editing, onChange, theme, multiline }) => {
  return (
    <div className={cn('p-3 rounded-lg', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}>
      <div className="text-[10px] font-semibold uppercase tracking-wider opacity-50 mb-1">{label}</div>
      {editing ? (
        multiline ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={3}
            className="w-full bg-transparent outline-none resize-none text-sm"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-transparent outline-none text-sm"
          />
        )
      ) : (
        <div className="text-sm">{value || <span className="opacity-40">—</span>}</div>
      )}
    </div>
  );
};

export { Contacts };
