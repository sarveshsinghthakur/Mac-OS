import { useEffect, useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { FileSystem, useFileSystem, FileNode } from '@/services/fileSystem';
import { FileIcon } from '@/components/icons/FileIcon';
import { cn, formatBytes, formatDate } from '@/utils';

const Trash: React.FC<{ windowId: string }> = () => {
  const theme = useSystemStore((s) => s.theme);
  const fs = useFileSystem();
  const [items, setItems] = useState<FileNode[]>([]);
  const [view, setView] = useState<'icon' | 'list'>('icon');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const refresh = async () => {
    const all = await FileSystem.getAll();
    setItems(all.filter((n) => n.trashed).sort((a, b) => b.modifiedAt - a.modifiedAt));
  };

  useEffect(() => {
    refresh();
  }, [fs]);

  const restore = async (id: string) => {
    await FileSystem.restore(id);
    refresh();
  };

  const remove = async (id: string) => {
    await FileSystem.delete(id);
    refresh();
  };

  const emptyTrash = async () => {
    if (confirm('Are you sure you want to permanently erase all items in the Trash?')) {
      await FileSystem.emptyTrash();
      refresh();
    }
  };

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('h-10 flex items-center px-3 gap-2 border-b flex-shrink-0', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className="text-sm font-semibold">Trash</div>
        <div className="flex-1" />
        <button
          onClick={emptyTrash}
          disabled={items.length === 0}
          className={cn('px-3 py-1 text-xs rounded transition-colors', items.length === 0 ? 'opacity-30' : theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}
        >
          Empty
        </button>
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => setView('icon')}
            className={cn('w-7 h-7 rounded flex items-center justify-center', view === 'icon' ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'))}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </button>
          <button
            onClick={() => setView('list')}
            className={cn('w-7 h-7 rounded flex items-center justify-center', view === 'list' ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'))}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="3" y="5" width="18" height="2" rx="0.5" />
              <rect x="3" y="11" width="18" height="2" rx="0.5" />
              <rect x="3" y="17" width="18" height="2" rx="0.5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full opacity-50">
            <div className="text-6xl mb-2">🗑️</div>
            <div className="text-sm">The Trash is empty</div>
          </div>
        ) : view === 'icon' ? (
          <div className="p-4 grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
            {items.map((item) => (
              <button
                key={item.id}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey) {
                    const ns = new Set(selected);
                    if (ns.has(item.id)) ns.delete(item.id);
                    else ns.add(item.id);
                    setSelected(ns);
                  } else {
                    setSelected(new Set([item.id]));
                  }
                }}
                onDoubleClick={() => restore(item.id)}
                className={cn(
                  'flex flex-col items-center gap-1 p-2 rounded-lg transition-colors',
                  selected.has(item.id) ? 'bg-blue-500/30' : 'hover:bg-white/5'
                )}
              >
                <div className="w-16 h-16 flex items-center justify-center pointer-events-none opacity-70">
                  <FileIcon node={item} size={64} />
                </div>
                <div className={cn('text-xs text-center line-clamp-2 px-1 rounded max-w-full', selected.has(item.id) && 'bg-blue-500 text-white')}>
                  {item.name}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="w-full text-xs">
            <div className={cn('flex items-center gap-2 px-3 h-7 border-b sticky top-0', theme === 'dark' ? 'bg-[#1E1E20] border-white/5' : 'bg-[#FAFAFA] border-black/5')}>
              <div className="flex-1 text-white/60">Name</div>
              <div className="w-32 text-white/60">Date Trashed</div>
              <div className="w-20 text-white/60">Size</div>
              <div className="w-24 text-white/60">Action</div>
            </div>
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelected(new Set([item.id]))}
                className={cn('flex items-center gap-2 px-3 h-7 cursor-pointer', selected.has(item.id) ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5'))}
              >
                <div className="flex-1 flex items-center gap-2 min-w-0">
                  <FileIcon node={item} size={20} />
                  <span className="truncate">{item.name}</span>
                </div>
                <div className={cn('w-32 text-xs', selected.has(item.id) ? 'text-white' : 'opacity-60')}>
                  {formatDate(new Date(item.modifiedAt))}
                </div>
                <div className={cn('w-20 text-xs', selected.has(item.id) ? 'text-white' : 'opacity-60')}>
                  {item.type === 'folder' ? '--' : formatBytes(item.size)}
                </div>
                <div className="w-24 flex gap-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); restore(item.id); }}
                    className="px-2 py-0.5 text-[10px] bg-blue-500 hover:bg-blue-600 text-white rounded"
                  >Restore</button>
                  <button
                    onClick={(e) => { e.stopPropagation(); remove(item.id); }}
                    className="px-2 py-0.5 text-[10px] bg-red-500 hover:bg-red-600 text-white rounded"
                  >Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={cn('h-6 flex items-center justify-end px-3 text-[10px] border-t', theme === 'dark' ? 'bg-[#1E1E20] border-white/5 text-white/50' : 'bg-[#FAFAFA] border-black/5 text-gray-500')}>
        {items.length} item{items.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
};

export { Trash };
