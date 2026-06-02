import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { DEFAULT_APPS } from '@/constants/apps';
import { AppIcon } from '@/components/icons/AppIcon';
import { FileSystem, FileNode } from '@/services/fileSystem';
import { FileIcon } from '@/components/icons/FileIcon';
import { AppId } from '@/types';
import { cn } from '@/utils';

interface SpotlightResult {
  type: 'app' | 'file' | 'action';
  id: string;
  title: string;
  subtitle: string;
  emoji?: string;
  appId?: AppId;
  fileNode?: FileNode;
  action?: () => void;
}

export const Spotlight: React.FC = () => {
  const open = useSystemStore((s) => s.spotlightOpen);
  const setOpen = useSystemStore((s) => s.setSpotlightOpen);
  const openWindow = useWindowStore((s) => s.openWindow);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [files, setFiles] = useState<FileNode[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      FileSystem.getAll().then((all) => setFiles(all));
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === ' ') {
        e.preventDefault();
        setOpen(!open);
      }
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const results: SpotlightResult[] = [];

  if (query) {
    const q = query.toLowerCase();
    DEFAULT_APPS.forEach((app) => {
      if (app.name.toLowerCase().includes(q) || app.id.toLowerCase().includes(q)) {
        results.push({
          type: 'app',
          id: app.id,
          title: app.name,
          subtitle: 'Application',
          appId: app.id,
        });
      }
    });

    files
      .filter((f) => !f.trashed && !f.system && (f.name.toLowerCase().includes(q) || (f.content?.toLowerCase().includes(q) ?? false)))
      .slice(0, 10)
      .forEach((file) => {
        results.push({
          type: 'file',
          id: file.id,
          title: file.name,
          subtitle: file.path,
          fileNode: file,
        });
      });

    if (q.includes('system setting') || q.includes('settings')) {
      results.push({
        type: 'app',
        id: 'system-settings',
        title: 'System Settings',
        subtitle: 'Application',
        appId: 'system-settings',
      });
    }
    if (q.includes('calculator') || q.includes('calc')) {
      results.push({
        type: 'app',
        id: 'calculator',
        title: 'Calculator',
        subtitle: 'Application',
        appId: 'calculator',
      });
    }
    if (q.includes('terminal') || q.includes('shell')) {
      results.push({
        type: 'app',
        id: 'terminal',
        title: 'Terminal',
        subtitle: 'Application',
        appId: 'terminal',
      });
    }
  } else {
    DEFAULT_APPS.slice(0, 6).forEach((app) => {
      results.push({
        type: 'app',
        id: app.id,
        title: app.name,
        subtitle: 'Application',
        appId: app.id,
      });
    });
  }

  useEffect(() => {
    setSelected(0);
  }, [query]);

  const launchResult = (result: SpotlightResult) => {
    if (result.type === 'app' && result.appId) {
      openWindow(result.appId);
    } else if (result.type === 'file' && result.fileNode) {
      const node = result.fileNode;
      const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
      const mime = node.mimeType ?? '';
      if (node.type === 'folder') {
        openWindow('finder', { data: { path: node.path } });
      } else if (ext === 'txt' || ext === 'md' || ext === 'rtf' || mime.startsWith('text/')) {
        openWindow('textedit', { data: { fileId: node.id } });
      } else if (ext === 'pdf' || mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'heic', 'webp', 'svg'].includes(ext) || mime.startsWith('video/')) {
        openWindow('preview', { data: { fileId: node.id } });
      } else {
        openWindow('preview', { data: { fileId: node.id } });
      }
    }
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      launchResult(results[selected]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-[8000]"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ y: -20, opacity: 0, scale: 0.95 }}
            animate={{ y: '50%', x: '-50%', opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-1/2 -translate-x-1/2 z-[8001] w-[680px] max-w-[90vw]"
            style={{ marginTop: 'calc(50vh - 200px)' }}
          >
            <div
              className="rounded-2xl overflow-hidden shadow-2xl border border-white/20"
              style={{
                backdropFilter: 'blur(60px) saturate(180%)',
                WebkitBackdropFilter: 'blur(60px) saturate(180%)',
                background: 'rgba(40, 40, 42, 0.7)',
              }}
            >
              <div className="flex items-center px-5 h-14 border-b border-white/10">
                <SearchIcon className="w-5 h-5 text-white/50 mr-3" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Spotlight Search"
                  className="flex-1 bg-transparent outline-none text-white text-lg font-light placeholder:text-white/40"
                />
              </div>
              {results.length > 0 && (
                <div className="max-h-96 overflow-y-auto">
                  {results.map((result, i) => (
                    <button
                      key={`${result.type}-${result.id}`}
                      onClick={() => launchResult(result)}
                      onMouseEnter={() => setSelected(i)}
                      className={cn(
                        'w-full flex items-center gap-3 px-5 py-2.5 transition-colors text-left',
                        i === selected ? 'bg-blue-500' : 'hover:bg-white/5'
                      )}
                    >
                      {result.type === 'app' && result.appId && (
                        <AppIcon appId={result.appId} size={36} shadow={false} />
                      )}
                      {result.type === 'file' && result.fileNode && (
                        <div className="w-9 h-9 flex items-center justify-center">
                          <FileIcon node={result.fileNode} size={32} />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-sm font-medium truncate">{result.title}</div>
                        <div className="text-white/50 text-xs truncate">{result.subtitle}</div>
                      </div>
                      <div className="text-white/30 text-xs uppercase tracking-wider">
                        {result.type === 'app' ? 'Application' : 'File'}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {query && results.length === 0 && (
                <div className="px-5 py-8 text-center text-white/40 text-sm">
                  No results for &quot;{query}&quot;
                </div>
              )}
              {!query && (
                <div className="px-5 py-3 text-white/30 text-xs flex items-center justify-between border-t border-white/10">
                  <span>Press Esc to close</span>
                  <span>↑↓ to navigate · ⏎ to open</span>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const SearchIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
