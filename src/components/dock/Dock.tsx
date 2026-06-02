import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDockStore, useContextMenuStore, buildDockContextMenu } from '@/store/uiStores';
import { useWindowStore } from '@/store/windowStore';
import { useSystemStore } from '@/store/systemStore';
import { DEFAULT_APPS } from '@/constants/apps';
import { AppIcon } from '@/components/icons/AppIcon';
import { AppId } from '@/types';

const DOCK_ITEM_SIZE = 52;
const DOCK_ITEM_GAP = 8;
const DOCK_MAX_SCALE = 1.7;

interface DockEntry {
  id: string;
  type: 'app' | 'separator';
  name?: string;
}

export const Dock: React.FC = () => {
  const pinnedApps = useDockStore((s) => s.pinnedApps);
  const recentApps = useDockStore((s) => s.recentApps);
  const addRecent = useDockStore((s) => s.addRecent);
  const openContextMenu = useContextMenuStore((s) => s.open);
  const openWindow = useWindowStore((s) => s.openWindow);
  const windows = useWindowStore((s) => s.windows);

  const dockRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [mouseX, setMouseX] = useState<number | null>(null);
  const [hoveredApp, setHoveredApp] = useState<string | null>(null);
  const [bouncingApp, setBouncingApp] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ name: string; x: number; y: number } | null>(null);

  const entries: DockEntry[] = [];
  entries.push({ id: 'finder', type: 'app', name: 'Finder' });
  pinnedApps
    .filter((id) => id !== 'finder')
    .forEach((id) => {
      const a = DEFAULT_APPS.find((app) => app.id === id);
      if (a) entries.push({ id: a.id, type: 'app', name: a.name });
    });

  const recentNotPinned = recentApps.filter((id) => !pinnedApps.includes(id));
  if (recentNotPinned.length > 0) {
    entries.push({ id: 'sep-recent', type: 'separator' });
    recentNotPinned.forEach((id) => {
      const a = DEFAULT_APPS.find((app) => app.id === id);
      if (a) entries.push({ id: a.id, type: 'app', name: a.name });
    });
  }
  entries.push({ id: 'sep-trash', type: 'separator' });
  entries.push({ id: 'trash', type: 'app', name: 'Trash' });

  const handleMouseMove = (e: React.MouseEvent) => {
    setMouseX(e.clientX);
  };

  const handleMouseLeave = () => {
    setMouseX(null);
    setHoveredApp(null);
    setTooltip(null);
  };

  const getScale = (itemLeft: number): number => {
    if (mouseX === null) return 1;
    const dist = Math.abs(mouseX - itemLeft);
    const maxDist = 100;
    if (dist > maxDist) return 1;
    const factor = 1 - dist / maxDist;
    return 1 + factor * (DOCK_MAX_SCALE - 1);
  };

  const handleAppClick = (appId: string) => {
    setBouncingApp(appId);
    setTimeout(() => setBouncingApp(null), 600);
    addRecent(appId);
    openWindow(appId as AppId);
  };

  const handleContextMenu = (e: React.MouseEvent, appId: string) => {
    e.preventDefault();
    e.stopPropagation();
    openContextMenu({
      type: 'dock',
      x: e.clientX,
      y: e.clientY,
      items: buildDockContextMenu(appId as AppId),
      payload: { appId },
    });
  };

  const isAppRunning = (appId: string) => {
    return Object.values(windows).some((w) => w.appId === appId);
  };

  return (
    <div
      className="absolute bottom-2 left-0 right-0 flex justify-center z-[6000] pointer-events-none"
    >
      <motion.div
        ref={dockRef}
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-auto"
      >
        <div
          className="flex items-end gap-1 px-2 py-1.5 rounded-2xl"
          style={{
            backdropFilter: 'blur(40px) saturate(180%)',
            WebkitBackdropFilter: 'blur(40px) saturate(180%)',
            background: 'rgba(255, 255, 255, 0.2)',
            boxShadow:
              '0 8px 32px rgba(0, 0, 0, 0.25), 0 0 0 0.5px rgba(255, 255, 255, 0.18) inset',
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {entries.map((entry, i) => {
            if (entry.type === 'separator') {
              return (
                <div
                  key={entry.id}
                  className="self-center w-px h-10 bg-white/30 mx-1"
                />
              );
            }
            const itemX = (dockRef.current?.getBoundingClientRect().left ?? 0) +
              i * (DOCK_ITEM_SIZE + DOCK_ITEM_GAP) +
              DOCK_ITEM_SIZE / 2;
            const scale = mouseX !== null ? getScale(itemX) : 1;
            return (
              <DockItem
                key={entry.id}
                ref={(el) => { itemRefs.current[entry.id] = el; }}
                appId={entry.id}
                size={DOCK_ITEM_SIZE}
                scale={scale}
                onClick={() => handleAppClick(entry.id)}
                onContextMenu={(e) => handleContextMenu(e, entry.id)}
                isRunning={isAppRunning(entry.id)}
                onHover={(hovered, x, y) => {
                  setHoveredApp(hovered ? entry.id : null);
                  setTooltip(hovered ? { name: entry.name ?? entry.id, x, y } : null);
                }}
                isBouncing={bouncingApp === entry.id}
                alwaysShow={entry.id === 'finder'}
              />
            );
          })}
        </div>
      </motion.div>

      <AnimatePresence>
        {tooltip && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.12 }}
            className="absolute pointer-events-none px-2.5 py-1 rounded-md text-xs font-medium text-white whitespace-nowrap"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              transform: 'translate(-50%, -100%)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              background: 'rgba(40, 40, 42, 0.85)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            }}
          >
            {tooltip.name}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

import { forwardRef } from 'react';

const DockItem = forwardRef<HTMLDivElement, {
  appId: string;
  size: number;
  scale: number;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  isRunning: boolean;
  onHover: (hovered: boolean, x: number, y: number) => void;
  isBouncing: boolean;
  alwaysShow?: boolean;
}>(({ appId, size, scale, onClick, onContextMenu, isRunning, onHover, isBouncing, alwaysShow }, ref) => {
  const localRef = useRef<HTMLDivElement>(null);

  return (
    <motion.div
      ref={(el) => {
        localRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) (ref as any).current = el;
      }}
      animate={{
        scale,
        y: isBouncing ? [0, -24, 0, -12, 0] : 0,
      }}
      transition={{
        scale: { duration: 0.15, ease: 'easeOut' },
        y: { duration: 0.6, ease: 'easeInOut' },
      }}
      className="relative cursor-pointer origin-bottom"
      onClick={onClick}
      onContextMenu={onContextMenu}
      onMouseEnter={() => {
        const rect = localRef.current?.getBoundingClientRect();
        if (rect) onHover(true, rect.left + rect.width / 2, rect.top);
      }}
      onMouseLeave={() => onHover(false, 0, 0)}
    >
      <div style={{ width: size, height: size }}>
        <AppIcon appId={appId} size={size} />
      </div>
      {isRunning && !alwaysShow && (
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white/80" />
      )}
    </motion.div>
  );
});
DockItem.displayName = 'DockItem';
