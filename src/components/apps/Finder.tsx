import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileSystem, FileNode, useFileSystem, Clipboard } from '@/services/fileSystem';
import { FileIcon } from '@/components/icons/FileIcon';
import { useSystemStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { useContextMenuStore } from '@/store/uiStores';
import { DEFAULT_TAGS } from '@/services/fileSystem';
import { cn, formatBytes, formatTime, formatDate } from '@/utils';

interface FinderProps {
  windowId: string;
}

type ViewMode = 'icon' | 'list' | 'column';
type SidebarSection = 'favorites' | 'locations' | 'tags';

const SIDEBAR_ITEMS = {
  favorites: [
    { id: 'fav-airdrop', name: 'AirDrop', icon: 'airdrop' },
    { id: 'fav-recents', name: 'Recents', icon: 'recents' },
    { id: 'fav-applications', name: 'Applications', icon: 'apps', path: '/Applications' },
    { id: 'fav-desktop', name: 'Desktop', icon: 'desktop', path: '/Users/user/Desktop' },
    { id: 'fav-documents', name: 'Documents', icon: 'documents', path: '/Users/user/Documents' },
    { id: 'fav-downloads', name: 'Downloads', icon: 'downloads', path: '/Users/user/Downloads' },
    { id: 'fav-pictures', name: 'Pictures', icon: 'pictures', path: '/Users/user/Pictures' },
    { id: 'fav-music', name: 'Music', icon: 'music', path: '/Users/user/Music' },
    { id: 'fav-movies', name: 'Movies', icon: 'movies', path: '/Users/user/Movies' },
  ],
  locations: [
    { id: 'loc-mac', name: 'Macintosh HD', icon: 'mac', path: '/' },
    { id: 'loc-network', name: 'Network', icon: 'network' },
  ],
  iCloud: [
    { id: 'icloud', name: 'iCloud Drive', icon: 'icloud' },
  ],
};

export const Finder: React.FC<FinderProps> = ({ windowId }) => {
  const fs = useFileSystem();
  const theme = useSystemStore((s) => s.theme);
  const openWindow = useWindowStore((s) => s.openWindow);
  const openContextMenu = useContextMenuStore((s) => s.open);

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [path, setPath] = useState<string>('/Users/user');
  const [viewMode, setViewMode] = useState<ViewMode>('icon');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'kind'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [children, setChildren] = useState<FileNode[]>([]);
  const [history, setHistory] = useState<string[]>(['/Users/user']);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [quickLookFile, setQuickLookFile] = useState<FileNode | null>(null);

  useEffect(() => {
    const init = async () => {
      const node = await FileSystem.getByPath(path);
      if (node) {
        setCurrentFolderId(node.id);
        const c = await FileSystem.getChildren(node.id);
        setChildren(c);
      } else {
        const root = await FileSystem.getById('root');
        if (root) {
          setCurrentFolderId(root.id);
          const c = await FileSystem.getChildren(root.id);
          setChildren(c);
          setPath('/');
        }
      }
    };
    init();
  }, [path]);

  useEffect(() => {
    const refresh = async () => {
      if (currentFolderId) {
        const c = await FileSystem.getChildren(currentFolderId);
        setChildren(c);
      }
    };
    refresh();
  }, [fs]);

  const navigate = useCallback((newPath: string) => {
    setPath(newPath);
    setSearchQuery('');
    setSelected(new Set());
    setHistory((h) => {
      const newHist = h.slice(0, historyIndex + 1);
      newHist.push(newPath);
      return newHist;
    });
    setHistoryIndex((i) => i + 1);
  }, [historyIndex]);

  const navigateBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setPath(history[historyIndex - 1]);
    }
  };

  const navigateForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setPath(history[historyIndex + 1]);
    }
  };

  const openFile = (node: FileNode) => {
    if (node.type === 'folder' || node.trashed) {
      navigate(node.path);
      return;
    }
    const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
    const mime = node.mimeType ?? '';
    if (ext === 'txt' || ext === 'md' || ext === 'rtf' || mime.startsWith('text/')) {
      openWindow('textedit', { data: { fileId: node.id } });
    } else if (ext === 'pdf') {
      openWindow('preview', { data: { fileId: node.id } });
    } else if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'heic', 'webp', 'svg'].includes(ext)) {
      openWindow('preview', { data: { fileId: node.id } });
    } else if (mime.startsWith('audio/') || ['mp3', 'wav', 'm4a', 'flac'].includes(ext)) {
      openWindow('music', { data: { fileId: node.id } });
    } else if (mime.startsWith('video/') || ['mp4', 'mov', 'm4v', 'webm'].includes(ext)) {
      openWindow('preview', { data: { fileId: node.id } });
    } else {
      setQuickLookFile(node);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, node: FileNode | null) => {
    e.preventDefault();
    e.stopPropagation();
    const isEmpty = !node;
    if (isEmpty) {
      openContextMenu({
        type: 'desktop',
        x: e.clientX,
        y: e.clientY,
        items: [
          {
            label: 'New Folder',
            shortcut: '⇧⌘N',
            action: async () => {
              if (currentFolderId) {
                const folder = await FileSystem.createFolder(currentFolderId, 'untitled folder');
                const c = await FileSystem.getChildren(currentFolderId);
                setChildren(c);
              }
            },
          },
          {
            label: 'Get Info',
            action: () => {},
          },
          { separator: true, label: '' },
          {
            label: 'View as Icons',
            action: () => setViewMode('icon'),
          },
          {
            label: 'View as List',
            action: () => setViewMode('list'),
          },
          { separator: true, label: '' },
          {
            label: 'Sort By',
            submenu: [
              { label: 'Name', action: () => setSortBy('name') },
              { label: 'Date Modified', action: () => setSortBy('date') },
              { label: 'Size', action: () => setSortBy('size') },
              { label: 'Kind', action: () => setSortBy('kind') },
            ],
          },
        ],
      });
    } else {
      openContextMenu({
        type: 'file',
        x: e.clientX,
        y: e.clientY,
        items: [
          {
            label: 'Open',
            action: () => openFile(node),
          },
          {
            label: 'Open With',
            submenu: [
              { label: 'Preview' },
              { label: 'TextEdit' },
            ],
          },
          { separator: true, label: '' },
          {
            label: 'Move to Trash',
            shortcut: '⌘⌫',
            destructive: true,
            action: async () => {
              await FileSystem.trash(node.id);
              if (currentFolderId) {
                const c = await FileSystem.getChildren(currentFolderId);
                setChildren(c);
              }
            },
          },
          { separator: true, label: '' },
          {
            label: 'Get Info',
            shortcut: '⌘I',
            action: () => setQuickLookFile(node),
          },
          { separator: true, label: '' },
          {
            label: 'Copy',
            shortcut: '⌘C',
            action: () => Clipboard.set({ id: `cb-${Date.now()}`, op: 'copy', nodeId: node.id, timestamp: Date.now() }),
          },
          {
            label: 'Cut',
            shortcut: '⌘X',
            action: () => Clipboard.set({ id: `cb-${Date.now()}`, op: 'cut', nodeId: node.id, timestamp: Date.now() }),
          },
          {
            label: 'Duplicate',
            shortcut: '⌘D',
            action: async () => {
              if (node.parentId) {
                const copy = await FileSystem.createFile(node.parentId, `${node.name} copy`, node.content || '', node.mimeType);
                if (currentFolderId) {
                  const c = await FileSystem.getChildren(currentFolderId);
                  setChildren(c);
                }
              }
            },
          },
          {
            label: 'Rename',
            action: () => {
              const newName = prompt('New name:', node.name);
              if (newName && newName !== node.name) {
                FileSystem.rename(node.id, newName);
              }
            },
          },
          { separator: true, label: '' },
          {
            label: node.favorite ? 'Remove from Favorites' : 'Add to Favorites',
            action: () => FileSystem.toggleFavorite(node.id),
          },
          {
            label: 'Tags',
            submenu: DEFAULT_TAGS.map((tag) => ({
              label: tag.name,
              action: () => {
                if (node.tags.includes(tag.id)) {
                  FileSystem.removeTag(node.id, tag.id);
                } else {
                  FileSystem.addTag(node.id, tag.id);
                }
              },
              checked: node.tags.includes(tag.id),
            })),
          },
        ],
        payload: { node },
      });
    }
  };

  const filteredChildren = searchQuery
    ? children.filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : children;

  const sortedChildren = [...filteredChildren].sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    let cmp = 0;
    if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
    else if (sortBy === 'date') cmp = b.modifiedAt - a.modifiedAt;
    else if (sortBy === 'size') cmp = b.size - a.size;
    else if (sortBy === 'kind') cmp = a.name.split('.').pop()?.localeCompare(b.name.split('.').pop() ?? '') ?? 0;
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const pathParts = path.split('/').filter(Boolean);

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <Sidebar
        theme={theme}
        onSelect={(p) => navigate(p)}
        currentPath={path}
        onContextMenu={handleContextMenu}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Toolbar
          theme={theme}
          onBack={navigateBack}
          onForward={navigateForward}
          canBack={historyIndex > 0}
          canForward={historyIndex < history.length - 1}
          viewMode={viewMode}
          setViewMode={setViewMode}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          pathParts={pathParts}
          navigate={(p) => {
            const fullPath = '/' + pathParts.slice(0, p + 1).join('/');
            navigate(fullPath);
          }}
        />
        <div
          className="flex-1 overflow-auto"
          onClick={() => setSelected(new Set())}
          onContextMenu={(e) => handleContextMenu(e, null)}
        >
          {viewMode === 'icon' && (
            <IconView
              nodes={sortedChildren}
              selected={selected}
              setSelected={setSelected}
              onOpen={openFile}
              onContextMenu={handleContextMenu}
              onQuickLook={setQuickLookFile}
              theme={theme}
            />
          )}
          {viewMode === 'list' && (
            <ListView
              nodes={sortedChildren}
              selected={selected}
              setSelected={setSelected}
              onOpen={openFile}
              onContextMenu={handleContextMenu}
              sortBy={sortBy}
              setSortBy={setSortBy}
              sortDir={sortDir}
              setSortDir={setSortDir}
              theme={theme}
            />
          )}
        </div>
        <StatusBar
          count={sortedChildren.length}
          selected={selected.size}
          theme={theme}
        />
      </div>

      <AnimatePresence>
        {quickLookFile && (
          <QuickLook
            file={quickLookFile}
            onClose={() => setQuickLookFile(null)}
            theme={theme}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const Sidebar: React.FC<{
  theme: 'light' | 'dark';
  onSelect: (path: string) => void;
  currentPath: string;
  onContextMenu: (e: React.MouseEvent, node: FileNode | null) => void;
}> = ({ theme, onSelect, currentPath, onContextMenu }) => {
  return (
    <div
      className={cn(
        'w-52 flex-shrink-0 overflow-y-auto py-2 border-r',
        theme === 'dark' ? 'bg-[#2A2A2C]/60 border-white/5' : 'bg-[#F5F5F7]/80 border-black/5'
      )}
    >
      <SidebarSection
        title="Favorites"
        items={SIDEBAR_ITEMS.favorites}
        theme={theme}
        onSelect={onSelect}
        currentPath={currentPath}
        renderIcon={(id) => <SidebarIcon id={id} theme={theme} />}
      />
      <SidebarSection
        title="iCloud"
        items={SIDEBAR_ITEMS.iCloud}
        theme={theme}
        onSelect={onSelect}
        currentPath={currentPath}
        renderIcon={(id) => <SidebarIcon id={id} theme={theme} />}
      />
      <SidebarSection
        title="Locations"
        items={SIDEBAR_ITEMS.locations}
        theme={theme}
        onSelect={onSelect}
        currentPath={currentPath}
        renderIcon={(id) => <SidebarIcon id={id} theme={theme} />}
      />
      <div className="px-3 mt-4">
        <div className={cn('text-xs font-semibold mb-2', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>Tags</div>
        <div className="space-y-0.5">
          {DEFAULT_TAGS.map((tag) => (
            <button
              key={tag.id}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-1 rounded text-xs transition-colors',
                theme === 'dark' ? 'hover:bg-white/10 text-white/80' : 'hover:bg-black/5 text-gray-700'
              )}
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tag.color }} />
              <span>{tag.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const SidebarSection: React.FC<{
  title: string;
  items: { id: string; name: string; icon: string; path?: string }[];
  theme: 'light' | 'dark';
  onSelect: (path: string) => void;
  currentPath: string;
  renderIcon: (id: string) => React.ReactNode;
}> = ({ title, items, theme, onSelect, currentPath, renderIcon }) => {
  return (
    <div className="px-3 mb-4">
      <div className={cn('text-xs font-semibold mb-1 px-1', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>
        {title}
      </div>
      <div className="space-y-0.5">
        {items.map((item) => {
          const isActive = item.path === currentPath;
          return (
            <button
              key={item.id}
              onClick={() => item.path && onSelect(item.path)}
              className={cn(
                'w-full flex items-center gap-2 px-2 py-1 rounded text-xs transition-colors',
                isActive
                  ? 'bg-blue-500 text-white'
                  : theme === 'dark'
                  ? 'hover:bg-white/10 text-white/80'
                  : 'hover:bg-black/5 text-gray-700'
              )}
            >
              {renderIcon(item.id)}
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const SidebarIcon: React.FC<{ id: string; theme: 'light' | 'dark' }> = ({ id }) => {
  const iconClass = 'w-4 h-4';
  const color = '#007AFF';
  if (id.includes('airdrop')) {
    return (
      <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 16a7 7 0 1114 0M8.5 12.5a3.5 3.5 0 017 0M12 20l-3-3m3 3l3-3m-3 3V14" />
      </svg>
    );
  }
  if (id.includes('recents')) {
    return (
      <svg className={iconClass} viewBox="0 0 24 24" fill={color}>
        <circle cx="12" cy="12" r="10" opacity="0.2" />
        <path d="M12 6v6l4 2" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (id.includes('applications')) {
    return (
      <svg className={iconClass} viewBox="0 0 24 24" fill={color}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }
  if (id.includes('desktop')) return <span>🖥️</span>;
  if (id.includes('documents')) return <span>📄</span>;
  if (id.includes('downloads')) return <span>⬇️</span>;
  if (id.includes('pictures')) return <span>🖼️</span>;
  if (id.includes('music')) return <span>🎵</span>;
  if (id.includes('movies')) return <span>🎬</span>;
  if (id.includes('mac')) return <span>💽</span>;
  if (id.includes('network')) return <span>📡</span>;
  if (id.includes('icloud')) return <span>☁️</span>;
  return <span>📁</span>;
};

const Toolbar: React.FC<{
  theme: 'light' | 'dark';
  onBack: () => void;
  onForward: () => void;
  canBack: boolean;
  canForward: boolean;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  pathParts: string[];
  navigate: (depth: number) => void;
}> = ({ theme, onBack, onForward, canBack, canForward, viewMode, setViewMode, searchQuery, setSearchQuery, pathParts, navigate }) => {
  return (
    <div
      className={cn(
        'h-10 flex items-center px-3 gap-2 border-b flex-shrink-0',
        theme === 'dark' ? 'bg-[#1E1E20] border-white/5' : 'bg-[#FAFAFA] border-black/5'
      )}
    >
      <div className="flex items-center gap-1">
        <button
          onClick={onBack}
          disabled={!canBack}
          className={cn('w-7 h-7 rounded flex items-center justify-center transition-colors', canBack ? (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5') : 'opacity-30')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          onClick={onForward}
          disabled={!canForward}
          className={cn('w-7 h-7 rounded flex items-center justify-center transition-colors', canForward ? (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5') : 'opacity-30')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
      <div className="flex-1 flex items-center gap-1 px-2 text-sm min-w-0">
        {pathParts.map((part, i) => (
          <button
            key={i}
            onClick={() => navigate(i)}
            className={cn(
              'px-1.5 py-0.5 rounded transition-colors flex-shrink-0',
              i === pathParts.length - 1 ? 'font-semibold' : 'opacity-70',
              theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
            )}
          >
            {part}
          </button>
        )).reduce<React.ReactNode[]>((acc, el, i) => {
          if (i > 0) acc.push(<span key={`sep-${i}`} className="opacity-40">▸</span>);
          acc.push(el);
          return acc;
        }, [])}
      </div>
      <div className={cn(
        'flex items-center gap-1.5 px-2.5 h-7 rounded-md w-48',
        theme === 'dark' ? 'bg-white/10' : 'bg-black/5'
      )}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-60">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search"
          className="flex-1 bg-transparent outline-none text-xs"
        />
      </div>
      <div className="flex items-center gap-0.5">
        <button
          onClick={() => setViewMode('icon')}
          className={cn('w-7 h-7 rounded flex items-center justify-center', viewMode === 'icon' ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'))}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        </button>
        <button
          onClick={() => setViewMode('list')}
          className={cn('w-7 h-7 rounded flex items-center justify-center', viewMode === 'list' ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'))}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="3" y="5" width="18" height="2" rx="0.5" />
            <rect x="3" y="11" width="18" height="2" rx="0.5" />
            <rect x="3" y="17" width="18" height="2" rx="0.5" />
          </svg>
        </button>
      </div>
    </div>
  );
};

const IconView: React.FC<{
  nodes: FileNode[];
  selected: Set<string>;
  setSelected: (s: Set<string>) => void;
  onOpen: (n: FileNode) => void;
  onContextMenu: (e: React.MouseEvent, n: FileNode) => void;
  onQuickLook: (n: FileNode) => void;
  theme: 'light' | 'dark';
}> = ({ nodes, selected, setSelected, onOpen, onContextMenu, onQuickLook, theme }) => {
  return (
    <div className="p-4 grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))' }}>
      {nodes.map((node) => {
        const isSelected = selected.has(node.id);
        return (
          <button
            key={node.id}
            onClick={(e) => {
              e.stopPropagation();
              if (e.metaKey || e.ctrlKey) {
                const newSet = new Set(selected);
                if (newSet.has(node.id)) newSet.delete(node.id);
                else newSet.add(node.id);
                setSelected(newSet);
              } else {
                setSelected(new Set([node.id]));
              }
            }}
            onDoubleClick={() => onOpen(node)}
            onContextMenu={(e) => onContextMenu(e, node)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onOpen(node);
              if (e.key === ' ' && !e.repeat) {
                e.preventDefault();
                onQuickLook(node);
              }
            }}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', node.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            className={cn(
              'flex flex-col items-center gap-1 p-2 rounded-lg transition-colors',
              isSelected ? 'bg-blue-500/30' : 'hover:bg-white/5'
            )}
          >
            <div className="w-16 h-16 flex items-center justify-center pointer-events-none">
              <FileIcon node={node} size={64} />
            </div>
            <div
              className={cn(
                'text-xs text-center line-clamp-2 px-1 rounded max-w-full',
                isSelected && 'bg-blue-500 text-white'
              )}
            >
              {node.name}
            </div>
          </button>
        );
      })}
    </div>
  );
};

const ListView: React.FC<{
  nodes: FileNode[];
  selected: Set<string>;
  setSelected: (s: Set<string>) => void;
  onOpen: (n: FileNode) => void;
  onContextMenu: (e: React.MouseEvent, n: FileNode) => void;
  sortBy: 'name' | 'date' | 'size' | 'kind';
  setSortBy: (s: 'name' | 'date' | 'size' | 'kind') => void;
  sortDir: 'asc' | 'desc';
  setSortDir: (d: 'asc' | 'desc') => void;
  theme: 'light' | 'dark';
}> = ({ nodes, selected, setSelected, onOpen, onContextMenu, sortBy, setSortBy, sortDir, setSortDir, theme }) => {
  const headers: { key: typeof sortBy; label: string; width: string }[] = [
    { key: 'name', label: 'Name', width: 'flex-1' },
    { key: 'date', label: 'Date Modified', width: 'w-32' },
    { key: 'size', label: 'Size', width: 'w-20' },
    { key: 'kind', label: 'Kind', width: 'w-32' },
  ];

  const handleSort = (key: typeof sortBy) => {
    if (sortBy === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  };

  return (
    <div className="w-full text-xs">
      <div
        className={cn(
          'flex items-center gap-2 px-3 h-7 border-b sticky top-0',
          theme === 'dark' ? 'bg-[#1E1E20] border-white/5' : 'bg-[#FAFAFA] border-black/5'
        )}
      >
        {headers.map((h) => (
          <button
            key={h.key}
            onClick={() => handleSort(h.key)}
            className={cn('flex items-center gap-1', h.width, theme === 'dark' ? 'text-white/60' : 'text-gray-500')}
          >
            <span>{h.label}</span>
            {sortBy === h.key && (
              <svg width="8" height="8" viewBox="0 0 12 12" fill="currentColor" className={sortDir === 'desc' ? 'rotate-180' : ''}>
                <path d="M6 2 L9 7 L3 7 Z" />
              </svg>
            )}
          </button>
        ))}
      </div>
      {nodes.map((node) => {
        const isSelected = selected.has(node.id);
        const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
        return (
          <div
            key={node.id}
            onClick={(e) => {
              e.stopPropagation();
              if (e.metaKey || e.ctrlKey) {
                const newSet = new Set(selected);
                if (newSet.has(node.id)) newSet.delete(node.id);
                else newSet.add(node.id);
                setSelected(newSet);
              } else {
                setSelected(new Set([node.id]));
              }
            }}
            onDoubleClick={() => onOpen(node)}
            onContextMenu={(e) => onContextMenu(e, node)}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', node.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            className={cn(
              'flex items-center gap-2 px-3 h-7 cursor-pointer',
              isSelected ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5')
            )}
          >
            <div className="flex-1 flex items-center gap-2 min-w-0">
              <FileIcon node={node} size={20} />
              <span className="truncate">{node.name}</span>
              {node.tags.length > 0 && (
                <div className="flex items-center gap-0.5 ml-1">
                  {node.tags.slice(0, 3).map((tagId) => {
                    const tag = DEFAULT_TAGS.find((t) => t.id === tagId);
                    if (!tag) return null;
                    return (
                      <div
                        key={tagId}
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: tag.color }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
            <div className={cn('w-32 text-xs', isSelected ? 'text-white' : (theme === 'dark' ? 'text-white/50' : 'text-gray-500'))}>
              {formatDate(new Date(node.modifiedAt))}
            </div>
            <div className={cn('w-20 text-xs', isSelected ? 'text-white' : (theme === 'dark' ? 'text-white/50' : 'text-gray-500'))}>
              {node.type === 'folder' ? '--' : formatBytes(node.size)}
            </div>
            <div className={cn('w-32 text-xs', isSelected ? 'text-white' : (theme === 'dark' ? 'text-white/50' : 'text-gray-500'))}>
              {node.type === 'folder' ? 'Folder' : ext.toUpperCase() + ' File'}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const StatusBar: React.FC<{
  count: number;
  selected: number;
  theme: 'light' | 'dark';
}> = ({ count, selected, theme }) => {
  return (
    <div
      className={cn(
        'h-6 flex items-center justify-end px-3 text-[10px] border-t',
        theme === 'dark' ? 'bg-[#1E1E20] border-white/5 text-white/50' : 'bg-[#FAFAFA] border-black/5 text-gray-500'
      )}
    >
      {selected > 0 ? `${selected} of ${count} selected` : `${count} items`}
    </div>
  );
};

const QuickLook: React.FC<{
  file: FileNode;
  onClose: () => void;
  theme: 'light' | 'dark';
}> = ({ file, onClose, theme }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          'w-[600px] max-h-[80vh] rounded-2xl shadow-2xl overflow-hidden',
          theme === 'dark' ? 'bg-[#2A2A2C] text-white' : 'bg-white text-gray-900'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={cn('p-4 flex items-center gap-3 border-b', theme === 'dark' ? 'border-white/10' : 'border-black/10')}>
          <FileIcon node={file} size={48} />
          <div className="flex-1 min-w-0">
            <div className="font-semibold truncate">{file.name}</div>
            <div className={cn('text-xs', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>
              {file.type === 'folder' ? 'Folder' : file.mimeType || 'File'} • {formatBytes(file.size)} • Modified {formatDate(new Date(file.modifiedAt))}
            </div>
          </div>
        </div>
        <div className="p-6 overflow-y-auto max-h-96">
          {file.type === 'file' && file.content ? (
            <pre className={cn('text-xs whitespace-pre-wrap font-mono', theme === 'dark' ? 'text-white/80' : 'text-gray-800')}>
              {file.content}
            </pre>
          ) : file.type === 'folder' ? (
            <div className={cn('text-sm', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>
              Folder: {file.name}
            </div>
          ) : (
            <div className={cn('text-sm', theme === 'dark' ? 'text-white/60' : 'text-gray-500')}>
              No preview available
            </div>
          )}
        </div>
        <div className={cn('p-3 flex justify-end gap-2 border-t', theme === 'dark' ? 'border-white/10' : 'border-black/10')}>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-sm rounded-md bg-blue-500 hover:bg-blue-600 text-white transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
