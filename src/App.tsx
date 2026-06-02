import { useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { useDesktopStore } from '@/store/desktopStore';
import { Wallpaper } from '@/components/wallpaper/Wallpaper';
import { Desktop } from '@/components/desktop/Desktop';
import { MenuBar } from '@/components/menubar/MenuBar';
import { Dock } from '@/components/dock/Dock';
import { WindowManager } from '@/components/window/WindowManager';
import { BootScreen } from '@/components/boot/BootScreen';
import { LockScreen } from '@/components/lock/LockScreen';
import { Spotlight } from '@/components/spotlight/Spotlight';
import { Launchpad } from '@/components/launchpad/Launchpad';
import { MissionControl } from '@/components/mission-control/MissionControl';
import { ContextMenu } from '@/components/context-menu/ContextMenu';
import { useGlobalShortcuts } from '@/hooks/useGlobalShortcuts';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/utils';
import { FileSystem } from '@/services/fileSystem';

export const App: React.FC = () => {
  const booted = useSystemStore((s) => s.booted);
  const locked = useSystemStore((s) => s.locked);
  const sleeping = useSystemStore((s) => s.sleeping);
  const shuttingDown = useSystemStore((s) => s.shuttingDown);
  const theme = useSystemStore((s) => s.theme);
  const activeSpaceId = useSystemStore((s) => s.activeSpaceId);
  const spaces = useDesktopStore((s) => s.spaces);

  useGlobalShortcuts();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.body.style.backgroundColor = theme === 'dark' ? '#000' : '#fff';
  }, [theme]);

  useEffect(() => {
    FileSystem.init().catch((err) => console.error('Filesystem init failed', err));
  }, []);

  const activeSpace = spaces.find((s) => s.id === activeSpaceId) ?? spaces[0];
  const currentWallpaper = activeSpace?.wallpaper ?? 'sequoia-dark';

  if (!booted) {
    return <BootScreen />;
  }

  return (
    <div className={cn('w-full h-full relative overflow-hidden select-none', theme === 'dark' ? 'dark' : '')}>
      <Wallpaper id={currentWallpaper as any} />

      <MenuBar />

      <Desktop />

      <WindowManager />

      <AnimatePresence>
        {sleeping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 z-[9999] bg-black"
            onClick={() => useSystemStore.getState().setSleeping(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shuttingDown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-[9999] bg-black flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
              className="w-12 h-12 border-4 border-white/10 border-t-white/80 rounded-full"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <LockScreen />

      <Spotlight />
      <Launchpad />
      <MissionControl />
      <ContextMenu />

      <Dock />
    </div>
  );
};
