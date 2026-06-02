import { useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { useDockStore } from '@/store/uiStores';

export const useGlobalShortcuts = () => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toLowerCase().includes('mac');
      const cmd = isMac ? e.metaKey : e.ctrlKey;
      const win = useWindowStore.getState();
      const sys = useSystemStore.getState();
      const dock = useDockStore.getState();

      if (e.key === 'F3' && !cmd) {
        e.preventDefault();
        sys.setMissionControlOpen(!sys.missionControlOpen);
      }
      if (e.key === 'F4' && !cmd) {
        e.preventDefault();
        sys.setLaunchpadOpen(!sys.launchpadOpen);
      }
      if (cmd && e.key === ' ') {
        e.preventDefault();
        sys.setSpotlightOpen(!sys.spotlightOpen);
      }
      if (cmd && e.key.toLowerCase() === 'q' && !e.shiftKey && !e.altKey) {
        const focused = win.getFocusedWindow();
        if (focused) {
          e.preventDefault();
          win.closeWindow(focused.id);
        }
      }
      if (cmd && e.key.toLowerCase() === 'w') {
        const focused = win.getFocusedWindow();
        if (focused) {
          e.preventDefault();
          win.closeWindow(focused.id);
        }
      }
      if (cmd && e.key.toLowerCase() === 'm') {
        const focused = win.getFocusedWindow();
        if (focused) {
          e.preventDefault();
          win.minimizeWindow(focused.id);
        }
      }
      if (cmd && e.altKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        sys.toggleTheme();
      }
      if (e.key === 'F11' || (cmd && e.key === 'Enter')) {
        const focused = win.getFocusedWindow();
        if (focused) {
          e.preventDefault();
          win.toggleMaximize(focused.id);
        }
      }
      if (cmd && e.key.toLowerCase() === 'n' && !e.shiftKey) {
        const focused = win.getFocusedWindow();
        if (focused) {
          e.preventDefault();
          win.openWindow(focused.appId);
          dock.addRecent(focused.appId);
        }
      }
      if (cmd && e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        const windows = Object.values(useWindowStore.getState().windows).filter((w) => !w.minimized);
        if (windows.length > 0) {
          const sorted = windows.sort((a, b) => b.zIndex - a.zIndex);
          win.focusWindow(sorted[0].id);
        }
      }
      if (cmd && e.key.toLowerCase() === 'g' && !e.shiftKey) {
        e.preventDefault();
        sys.setMissionControlOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
};
