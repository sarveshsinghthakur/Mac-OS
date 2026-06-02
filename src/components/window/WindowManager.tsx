import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWindowStore } from '@/store/windowStore';
import { useSystemStore } from '@/store/systemStore';
import { WindowState, AppId } from '@/types';
import { DEFAULT_APPS } from '@/constants/apps';
import { AppIcon } from '@/components/icons/AppIcon';
import { AppContent } from '@/components/apps/AppContent';
import { cn, MENU_BAR_HEIGHT } from '@/utils';

export const WindowManager: React.FC = () => {
  const windows = useWindowStore((s) => s.windows);
  const activeSpaceId = useSystemStore((s) => s.activeSpaceId);

  const visibleWindows = Object.values(windows).filter((w) => w.spaceId === activeSpaceId);

  return (
    <div className="absolute inset-0 pointer-events-none">
      <AnimatePresence>
        {visibleWindows.map((win) => (
          <Window key={win.id} window={win} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const Window: React.FC<{ window: WindowState }> = ({ window: win }) => {
  const appDef = DEFAULT_APPS.find((a) => a.id === win.appId);
  const dragRef = useRef<{ startX: number; startY: number; winX: number; winY: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);
  const theme = useSystemStore((s) => s.theme);

  const focusWindow = useWindowStore((s) => s.focusWindow);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
  const toggleMaximize = useWindowStore((s) => s.toggleMaximize);
  const moveWindow = useWindowStore((s) => s.moveWindow);
  const resizeWindow = useWindowStore((s) => s.resizeWindow);
  const snapWindow = useWindowStore((s) => s.snapWindow);

  if (!appDef) return null;

  const onTitleBarMouseDown = (e: React.MouseEvent) => {
    if (win.maximized) return;
    if ((e.target as HTMLElement).closest('button')) return;
    focusWindow(win.id);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      winX: win.x,
      winY: win.y,
    };
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      let newX = dragRef.current.winX + dx;
      let newY = dragRef.current.winY + dy;
      const snapThreshold = 20;
      const vw = window.innerWidth;
      const vh = window.innerHeight - MENU_BAR_HEIGHT;
      if (newY < MENU_BAR_HEIGHT + snapThreshold) {
        snapWindow(win.id, 'maximize');
        setIsSnapping(true);
        setTimeout(() => setIsSnapping(false), 200);
      }
      if (newX < snapThreshold && !isSnapping) {
        snapWindow(win.id, 'left');
      } else if (newX + win.width > vw - snapThreshold && !isSnapping) {
        snapWindow(win.id, 'right');
      } else {
        newY = Math.max(MENU_BAR_HEIGHT - 30, newY);
        moveWindow(win.id, newX, newY);
      }
    };
    const onUp = () => {
      setIsDragging(false);
      dragRef.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDragging, win.id, win.width, moveWindow, snapWindow, isSnapping]);

  const onResizeMouseDown = (corner: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    focusWindow(win.id);
    if (!win.resizable || win.maximized) return;
    setIsResizing(true);
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = win.width;
    const startH = win.height;
    const startWinX = win.x;
    const startWinY = win.y;
    const minW = appDef.minSize?.width ?? 200;
    const minH = appDef.minSize?.height ?? 120;

    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      const vw = window.innerWidth;
      const vh = window.innerHeight - MENU_BAR_HEIGHT;
      let newW = startW;
      let newH = startH;
      let newX = startWinX;
      let newY = startWinY;
      if (corner.includes('e')) newW = Math.min(vw - startWinX, Math.max(minW, startW + dx));
      if (corner.includes('s')) newH = Math.min(vh - startWinY, Math.max(minH, startH + dy));
      if (corner.includes('w')) {
        newW = Math.max(minW, startW - dx);
        newX = startWinX + (startW - newW);
      }
      if (corner.includes('n')) {
        newH = Math.max(minH, startH - dy);
        newY = startWinY + (startH - newH);
      }
      resizeWindow(win.id, newW, newH, newX, newY);
    };
    const onUp = () => setIsResizing(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp, { once: true });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{
        opacity: win.minimized ? 0 : 1,
        scale: win.minimized ? 0.4 : 1,
        y: win.minimized ? window.innerHeight : 0,
      }}
      exit={{ opacity: 0, scale: 0.92, y: 20 }}
      transition={{
        opacity: { duration: 0.15 },
        scale: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
        y: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
      }}
      className={cn('absolute pointer-events-auto', isDragging || isResizing ? '' : '')}
      style={{
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      }}
      onMouseDown={() => focusWindow(win.id)}
    >
      <div
        className={cn(
          'w-full h-full rounded-xl overflow-hidden flex flex-col',
          theme === 'dark' ? 'shadow-windowDark' : 'shadow-window',
          win.focused ? 'ring-1 ring-blue-500/20' : 'ring-1 ring-black/5'
        )}
        style={{
          background: theme === 'dark' ? '#1E1E20' : '#FFFFFF',
        }}
      >
        <div
          className={cn(
            'h-7 flex items-center px-2.5 select-none flex-shrink-0 border-b',
            theme === 'dark'
              ? 'bg-[#2A2A2C] border-white/5'
              : 'bg-[#ECECEC] border-black/5',
            !win.focused && 'opacity-90'
          )}
          onMouseDown={onTitleBarMouseDown}
          onDoubleClick={() => win.resizable && toggleMaximize(win.id)}
        >
          <div className="flex items-center gap-1.5 group">
            <button
              onClick={(e) => { e.stopPropagation(); closeWindow(win.id); }}
              className="w-3 h-3 rounded-full bg-[#FF5F57] hover:brightness-110 flex items-center justify-center"
              title="Close"
            >
              <CloseIcon className="w-2 h-2 text-black opacity-0 group-hover:opacity-60" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); minimizeWindow(win.id); }}
              className="w-3 h-3 rounded-full bg-[#FEBC2E] hover:brightness-110 flex items-center justify-center"
              title="Minimize"
            >
              <MinimizeIcon className="w-2 h-2 text-black opacity-0 group-hover:opacity-60" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); win.resizable && toggleMaximize(win.id); }}
              className="w-3 h-3 rounded-full bg-[#28C840] hover:brightness-110 flex items-center justify-center"
              title="Maximize"
            >
              <MaximizeIcon className="w-2 h-2 text-black opacity-0 group-hover:opacity-60" />
            </button>
          </div>
          <div className="flex-1 text-center text-xs font-semibold truncate px-4" style={{ color: theme === 'dark' ? '#F5F5F7' : '#1D1D1F' }}>
            {win.title}
          </div>
          <div className="w-12" />
        </div>
        <div className="flex-1 overflow-hidden relative">
          <AppContent appId={win.appId} windowId={win.id} />
        </div>
        {win.resizable && !win.maximized && (
          <>
            <ResizeHandle direction="n" onMouseDown={onResizeMouseDown('n')} />
            <ResizeHandle direction="s" onMouseDown={onResizeMouseDown('s')} />
            <ResizeHandle direction="e" onMouseDown={onResizeMouseDown('e')} />
            <ResizeHandle direction="w" onMouseDown={onResizeMouseDown('w')} />
            <ResizeHandle direction="ne" onMouseDown={onResizeMouseDown('ne')} corner="ne" />
            <ResizeHandle direction="nw" onMouseDown={onResizeMouseDown('nw')} corner="nw" />
            <ResizeHandle direction="se" onMouseDown={onResizeMouseDown('se')} corner="se" />
            <ResizeHandle direction="sw" onMouseDown={onResizeMouseDown('sw')} corner="sw" />
          </>
        )}
      </div>
    </motion.div>
  );
};

const ResizeHandle: React.FC<{
  direction: string;
  onMouseDown: (e: React.MouseEvent) => void;
  corner?: string;
}> = ({ direction, onMouseDown, corner }) => {
  const cursorMap: Record<string, string> = {
    n: 'ns-resize',
    s: 'ns-resize',
    e: 'ew-resize',
    w: 'ew-resize',
    ne: 'nesw-resize',
    nw: 'nwse-resize',
    se: 'nwse-resize',
    sw: 'nesw-resize',
  };
  const positionMap: Record<string, React.CSSProperties> = {
    n: { top: 0, left: 8, right: 8, height: 4, cursor: cursorMap[direction] },
    s: { bottom: 0, left: 8, right: 8, height: 4, cursor: cursorMap[direction] },
    e: { top: 8, bottom: 8, right: 0, width: 4, cursor: cursorMap[direction] },
    w: { top: 8, bottom: 8, left: 0, width: 4, cursor: cursorMap[direction] },
    ne: { top: 0, right: 0, width: 8, height: 8, cursor: cursorMap[direction] },
    nw: { top: 0, left: 0, width: 8, height: 8, cursor: cursorMap[direction] },
    se: { bottom: 0, right: 0, width: 8, height: 8, cursor: cursorMap[direction] },
    sw: { bottom: 0, left: 0, width: 8, height: 8, cursor: cursorMap[direction] },
  };
  return (
    <div
      onMouseDown={onMouseDown}
      className="absolute z-10"
      style={positionMap[direction]}
    />
  );
};

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 12 12" strokeWidth="1.5" stroke="currentColor">
    <line x1="2" y1="2" x2="10" y2="10" />
    <line x1="10" y1="2" x2="2" y2="10" />
  </svg>
);

const MinimizeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 12 12" strokeWidth="1.5" stroke="currentColor">
    <line x1="2" y1="6" x2="10" y2="6" />
  </svg>
);

const MaximizeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 12 12" strokeWidth="1.5" stroke="currentColor">
    <polygon points="3,2 10,2 10,9 3,9" fill="none" />
  </svg>
);
