import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContextMenuStore, buildDesktopContextMenu } from '@/store/uiStores';
import { cn } from '@/utils';

export const ContextMenu: React.FC = () => {
  const menu = useContextMenuStore((s) => s.menu);
  const close = useContextMenuStore((s) => s.close);

  useEffect(() => {
    const onClick = () => close();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('click', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [close]);

  if (!menu) return null;

  const maxX = window.innerWidth - 260;
  const maxY = window.innerHeight - 300;
  const x = Math.min(menu.x, maxX);
  const y = Math.min(menu.y, maxY);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.1 }}
        className="absolute py-1 rounded-lg shadow-2xl border border-white/15 min-w-[200px] z-[9500]"
        style={{
          left: x,
          top: y,
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          background: 'rgba(40, 40, 42, 0.85)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {menu.items.map((item, i) => (
          <ContextMenuItemRenderer key={i} item={item} onAction={close} />
        ))}
      </motion.div>
    </AnimatePresence>
  );
};

const ContextMenuItemRenderer: React.FC<{
  item: any;
  onAction: () => void;
  level?: number;
}> = ({ item, onAction, level = 0 }) => {
  const [submenuOpen, setSubmenuOpen] = useState(false);

  if (item.separator) {
    return <div className="h-px bg-white/10 mx-2 my-1" />;
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setSubmenuOpen(true)}
      onMouseLeave={() => setSubmenuOpen(false)}
    >
      <button
        onClick={() => {
          if (!item.submenu) {
            item.action?.();
            onAction();
          }
        }}
        disabled={item.disabled}
        className={cn(
          'w-full px-3 py-1 flex items-center justify-between gap-6 text-white text-xs transition-colors',
          item.disabled ? 'opacity-40' : 'hover:bg-blue-500'
        )}
      >
        <span>{item.label}</span>
        <span className="flex items-center gap-2">
          {item.shortcut && <span className="opacity-60 text-[11px]">{item.shortcut}</span>}
          {item.submenu && <span className="opacity-60 text-[10px]">▸</span>}
        </span>
      </button>
      {item.submenu && submenuOpen && (
        <div
          className="absolute top-0 py-1 rounded-lg shadow-2xl border border-white/15 min-w-[200px]"
          style={{
            left: '100%',
            marginLeft: 4,
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            background: 'rgba(40, 40, 42, 0.85)',
          }}
        >
          {item.submenu.map((sub: any, j: number) => (
            <ContextMenuItemRenderer key={j} item={sub} onAction={onAction} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};
