import { useState, useMemo } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Book {
  id: string;
  title: string;
  author: string;
  progress: number;
  category: string;
  gradient: string;
  emoji: string;
  description: string;
  rating: number;
  pages: number;
}

const BOOKS: Book[] = [
  { id: 'b1', title: 'The Midnight Library', author: 'Matt Haig', progress: 65, category: 'Fiction', gradient: 'from-indigo-600 to-purple-700', emoji: '📕', description: 'Between life and death there is a library...', rating: 4.5, pages: 304 },
  { id: 'b2', title: 'Project Hail Mary', author: 'Andy Weir', progress: 22, category: 'Sci-Fi', gradient: 'from-yellow-500 to-orange-600', emoji: '🚀', description: 'A lone astronaut must save humanity.', rating: 4.8, pages: 496 },
  { id: 'b3', title: 'Atomic Habits', author: 'James Clear', progress: 100, category: 'Self-Help', gradient: 'from-green-500 to-emerald-700', emoji: '⚛️', description: 'Tiny changes, remarkable results.', rating: 4.7, pages: 320 },
  { id: 'b4', title: 'Sapiens', author: 'Yuval Noah Harari', progress: 45, category: 'History', gradient: 'from-amber-500 to-red-600', emoji: '🌍', description: 'A brief history of humankind.', rating: 4.6, pages: 464 },
  { id: 'b5', title: 'The Silent Patient', author: 'Alex Michaelides', progress: 0, category: 'Thriller', gradient: 'from-slate-700 to-gray-900', emoji: '🔇', description: 'A woman shoots her husband and never speaks again.', rating: 4.4, pages: 336 },
  { id: 'b6', title: 'Educated', author: 'Tara Westover', progress: 78, category: 'Memoir', gradient: 'from-pink-400 to-rose-600', emoji: '📚', description: 'A memoir about a woman who escapes survivalist family.', rating: 4.7, pages: 334 },
  { id: 'b7', title: 'Dune', author: 'Frank Herbert', progress: 30, category: 'Sci-Fi', gradient: 'from-yellow-600 to-amber-800', emoji: '🏜️', description: 'A sci-fi epic of politics, religion, and ecology.', rating: 4.5, pages: 688 },
  { id: 'b8', title: 'The Pragmatic Programmer', author: 'David Thomas', progress: 55, category: 'Tech', gradient: 'from-blue-500 to-indigo-700', emoji: '💻', description: 'From journeyman to master.', rating: 4.6, pages: 352 },
  { id: 'b9', title: 'Where the Crawdads Sing', author: 'Delia Owens', progress: 0, category: 'Fiction', gradient: 'from-teal-400 to-cyan-700', emoji: '🦅', description: 'A coming-of-age murder mystery.', rating: 4.7, pages: 368 },
  { id: 'b10', title: 'Steve Jobs', author: 'Walter Isaacson', progress: 88, category: 'Biography', gradient: 'from-gray-700 to-black', emoji: '🍎', description: 'The biography of Apple co-founder.', rating: 4.5, pages: 656 },
];

const Books: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [tab, setTab] = useState<'reading' | 'library' | 'store' | 'audiobooks'>('reading');
  const [selected, setSelected] = useState<Book | null>(null);
  const [search, setSearch] = useState('');

  const reading = BOOKS.filter((b) => b.progress > 0 && b.progress < 100);
  const finished = BOOKS.filter((b) => b.progress === 100);
  const filtered = BOOKS.filter((b) => b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-52 flex-shrink-0 py-3 border-r', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        {([
          ['reading', '📖', 'Reading Now'],
          ['library', '📚', 'Library'],
          ['store', '🔍', 'Book Store'],
          ['audiobooks', '🎧', 'Audiobooks'],
        ] as const).map(([key, icon, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              'w-full flex items-center gap-2 px-4 py-1.5 text-sm transition-colors',
              tab === key
                ? 'bg-orange-500 text-white'
                : theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
            )}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </button>
        ))}
        <div className="px-4 mt-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider opacity-50 mb-2">Collections</div>
          {['Favorites', 'Want to Read', 'Fiction', 'Non-Fiction', 'Sci-Fi', 'Biography'].map((cat) => (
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
          <div className={cn('flex-1 flex items-center gap-2 px-3 h-7 rounded-md max-w-xs', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search books"
              className="flex-1 bg-transparent outline-none text-xs"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'reading' && (
            <>
              <h1 className="text-2xl font-bold mb-4">Continue Reading</h1>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {reading.map((book) => (
                  <BookCard key={book.id} book={book} onClick={() => setSelected(book)} theme={theme} showProgress />
                ))}
              </div>
              {finished.length > 0 && (
                <>
                  <h2 className="text-xl font-semibold mb-3">Finished</h2>
                  <div className="grid grid-cols-3 gap-3">
                    {finished.map((book) => (
                      <BookCard key={book.id} book={book} onClick={() => setSelected(book)} theme={theme} />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
          {tab === 'library' && (
            <>
              <h1 className="text-2xl font-bold mb-4">My Library</h1>
              <div className="grid grid-cols-4 gap-3">
                {filtered.map((book) => (
                  <BookCard key={book.id} book={book} onClick={() => setSelected(book)} theme={theme} />
                ))}
              </div>
            </>
          )}
          {tab === 'store' && (
            <>
              <h1 className="text-2xl font-bold mb-4">Book Store</h1>
              <div className={cn('rounded-xl p-6 mb-6 bg-gradient-to-r from-orange-500 to-pink-500 text-white')}>
                <h2 className="text-xl font-bold mb-1">Featured Today</h2>
                <p className="text-sm opacity-90">Top picks from editors and bestselling lists.</p>
              </div>
              <h2 className="text-xl font-semibold mb-3">Bestsellers</h2>
              <div className="grid grid-cols-4 gap-3">
                {BOOKS.slice(0, 8).map((book) => (
                  <BookCard key={book.id} book={book} onClick={() => setSelected(book)} theme={theme} />
                ))}
              </div>
            </>
          )}
          {tab === 'audiobooks' && (
            <>
              <h1 className="text-2xl font-bold mb-4">Audiobooks</h1>
              <div className="grid grid-cols-3 gap-3">
                {BOOKS.slice(0, 6).map((book) => (
                  <BookCard key={book.id} book={book} onClick={() => setSelected(book)} theme={theme} />
                ))}
              </div>
            </>
          )}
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
                <div className="w-32 h-44 rounded-md bg-gradient-to-br from-amber-100 to-amber-300 flex items-center justify-center text-6xl shadow-xl">
                  {selected.emoji}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-1">{selected.title}</h2>
                  <p className="text-sm opacity-90 mb-2">{selected.author}</p>
                  <div className="text-xs opacity-80">⭐ {selected.rating} · {selected.pages} pages · {selected.category}</div>
                </div>
              </div>
            </div>
            <div className="p-5 flex-1 overflow-y-auto">
              <p className="text-sm mb-4">{selected.description}</p>
              {selected.progress > 0 && (
                <div>
                  <div className="text-xs opacity-60 mb-1">Progress: {selected.progress}%</div>
                  <div className="w-full h-2 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500" style={{ width: `${selected.progress}%` }} />
                  </div>
                </div>
              )}
            </div>
            <div className={cn('p-3 border-t flex justify-end gap-2', theme === 'dark' ? 'border-white/10' : 'border-black/10')}>
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-md"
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

const BookCard: React.FC<{ book: Book; onClick: () => void; theme: 'light' | 'dark'; showProgress?: boolean }> = ({ book, onClick, theme, showProgress }) => {
  return (
    <button onClick={onClick} className={cn('text-left rounded-lg overflow-hidden transition-transform hover:scale-[1.02]', theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-black/[0.03] hover:bg-black/[0.06]')}>
      <div className={cn('h-32 bg-gradient-to-br flex items-center justify-center text-5xl', book.gradient)}>
        {book.emoji}
      </div>
      <div className="p-2">
        <div className="font-semibold text-xs truncate">{book.title}</div>
        <div className="text-[10px] opacity-60 truncate">{book.author}</div>
        {showProgress && book.progress > 0 && (
          <div className="mt-1.5">
            <div className="w-full h-1 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-orange-500" style={{ width: `${book.progress}%` }} />
            </div>
            <div className="text-[9px] opacity-50 mt-0.5">Page {Math.round((book.pages * book.progress) / 100)} of {book.pages}</div>
          </div>
        )}
      </div>
    </button>
  );
};

export { Books };
