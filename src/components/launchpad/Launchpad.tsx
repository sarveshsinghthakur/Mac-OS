import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { useDockStore } from '@/store/uiStores';
import { AppIcon } from '@/components/icons/AppIcon';
import { DEFAULT_APPS, DEFAULT_DOCK_APPS } from '@/constants/apps';
import { AppDefinition } from '@/types';
import { cn } from '@/utils';

const PAGE_SIZE = 35;

export const Launchpad: React.FC = () => {
  const open = useSystemStore((s) => s.launchpadOpen);
  const setOpen = useSystemStore((s) => s.setLaunchpadOpen);
  const openWindow = useWindowStore((s) => s.openWindow);
  const addRecent = useDockStore((s) => s.addRecent);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setPage(0);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F4' || (e.key === 'l' && (e.metaKey || e.ctrlKey))) {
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

  const filtered = useMemo(() => {
    return query
      ? DEFAULT_APPS.filter((a) => a.name.toLowerCase().includes(query.toLowerCase()))
      : DEFAULT_APPS;
  }, [query]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const currentPage = Math.min(page, totalPages - 1);
  const visibleApps = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const handleAppClick = (app: AppDefinition) => {
    addRecent(app.id);
    openWindow(app.id);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 z-[8500] flex flex-col items-center pt-12 pb-16"
          style={{
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            background: 'rgba(0, 0, 0, 0.5)',
          }}
          onClick={() => setOpen(false)}
        >
          <div className="w-full max-w-5xl px-8" onClick={(e) => e.stopPropagation()}>
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Search"
              autoFocus
              className="w-full max-w-md mx-auto block px-4 py-2 rounded-xl text-center text-white text-sm bg-white/10 outline-none placeholder:text-white/40 border border-white/15 focus:border-white/30 transition-colors"
            />
          </div>
          <div className="flex-1 w-full max-w-6xl px-12 py-8 flex items-center justify-center">
            <div className="grid grid-cols-7 gap-x-8 gap-y-6">
              {visibleApps.map((app) => (
                <button
                  key={app.id}
                  onClick={() => handleAppClick(app)}
                  className="flex flex-col items-center gap-2 group w-28"
                >
                  <div className="transition-transform group-hover:scale-110">
                    <AppIcon appId={app.id} size={64} />
                  </div>
                  <span className="text-white text-xs text-center truncate w-full group-hover:text-white">
                    {app.name}
                  </span>
                </button>
              ))}
              {visibleApps.length === 0 && (
                <div className="col-span-7 text-center text-white/50 text-sm py-12">
                  No results for &quot;{query}&quot;
                </div>
              )}
            </div>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center gap-2 pb-4">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={cn(
                    'w-2 h-2 rounded-full transition-all',
                    i === currentPage ? 'bg-white w-6' : 'bg-white/40'
                  )}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
