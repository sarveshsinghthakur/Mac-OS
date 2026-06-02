import { create } from 'zustand';
import { WindowState, AppId } from '@/types';
import { nanoid } from 'nanoid';
import { DEFAULT_APPS } from '@/constants/apps';
import { MENU_BAR_HEIGHT } from '@/utils';
import { useSystemStore } from './systemStore';

interface WindowStore {
  windows: Record<string, WindowState>;
  zCounter: number;
  openWindow: (appId: AppId, options?: Partial<WindowState>) => string;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  toggleMaximize: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  resizeWindow: (id: string, width: number, height: number, x?: number, y?: number) => void;
  snapWindow: (id: string, snap: 'left' | 'right' | 'top' | 'maximize') => void;
  setWindowData: (id: string, data: unknown) => void;
  getWindowsForSpace: (spaceId: string) => WindowState[];
  getWindowsForApp: (appId: AppId) => WindowState[];
  isAppRunning: (appId: AppId) => boolean;
  isWindowFocused: (id: string) => boolean;
  getFocusedWindow: () => WindowState | null;
  closeAllForApp: (appId: AppId) => void;
}

const getAppDef = (appId: AppId) => DEFAULT_APPS.find((a) => a.id === appId);

const offsetWindows = (existing: WindowState[], appId: AppId) => {
  const offset = existing.filter((w) => w.appId === appId).length * 24;
  return offset;
};

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: {},
  zCounter: 100,

  openWindow: (appId, options) => {
    const def = getAppDef(appId);
    if (!def) return '';

    if (def.singleton) {
      const existing = Object.values(get().windows).find(
        (w) => w.appId === appId && !w.minimized
      );
      if (existing) {
        get().focusWindow(existing.id);
        return existing.id;
      }
    }

    const existing = Object.values(get().windows).filter((w) => w.appId === appId);
    const offset = offsetWindows(existing, appId);

    const id = `win-${nanoid(8)}`;
    const state = useSystemStore.getState();
    const width = options?.width ?? def.defaultSize?.width ?? 800;
    const height = options?.height ?? def.defaultSize?.height ?? 500;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight - MENU_BAR_HEIGHT;
    const x = options?.x ?? Math.max(20, (viewportWidth - width) / 2 + offset);
    const y = options?.y ?? Math.max(20, (viewportHeight - height) / 2 + offset - 40);

    const newZ = get().zCounter + 1;

    set((s) => ({
      windows: {
        ...s.windows,
        [id]: {
          id,
          appId,
          title: def.name,
          x,
          y,
          width,
          height,
          minimized: false,
          maximized: false,
          focused: true,
          zIndex: newZ,
          resizable: def.resizable ?? true,
          spaceId: state.activeSpaceId,
          data: options?.data,
        },
      },
      zCounter: newZ,
    }));

    Object.entries(get().windows).forEach(([wid, w]) => {
      if (wid !== id) {
        set((s) => ({
          windows: { ...s.windows, [wid]: { ...w, focused: false } },
        }));
      }
    });

    return id;
  },

  closeWindow: (id) => {
    set((s) => {
      const newWindows = { ...s.windows };
      delete newWindows[id];
      return { windows: newWindows };
    });
  },

  focusWindow: (id) => {
    const win = get().windows[id];
    if (!win) return;
    const newZ = get().zCounter + 1;
    set((s) => ({
      zCounter: newZ,
      windows: {
        ...s.windows,
        [id]: { ...win, focused: true, minimized: false, zIndex: newZ },
      },
    }));
    Object.entries(get().windows).forEach(([wid, w]) => {
      if (wid !== id && w.focused) {
        set((s) => ({
          windows: { ...s.windows, [wid]: { ...w, focused: false } },
        }));
      }
    });
  },

  minimizeWindow: (id) => {
    const win = get().windows[id];
    if (!win) return;
    set((s) => ({
      windows: { ...s.windows, [id]: { ...win, minimized: !win.minimized, focused: false } },
    }));
  },

  toggleMaximize: (id) => {
    const win = get().windows[id];
    if (!win) return;
    if (win.maximized) {
      set((s) => ({
        windows: {
          ...s.windows,
          [id]: {
            ...win,
            maximized: false,
            x: win.prevX ?? win.x,
            y: win.prevY ?? win.y,
            width: win.prevWidth ?? win.width,
            height: win.prevHeight ?? win.height,
            focused: true,
          },
        },
      }));
    } else {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight - MENU_BAR_HEIGHT;
      set((s) => ({
        windows: {
          ...s.windows,
          [id]: {
            ...win,
            maximized: true,
            prevX: win.x,
            prevY: win.y,
            prevWidth: win.width,
            prevHeight: win.height,
            x: 0,
            y: 0,
            width: viewportWidth,
            height: viewportHeight,
            focused: true,
          },
        },
      }));
    }
  },

  moveWindow: (id, x, y) => {
    const win = get().windows[id];
    if (!win || win.maximized) return;
    set((s) => ({
      windows: { ...s.windows, [id]: { ...win, x, y } },
    }));
  },

  resizeWindow: (id, width, height, x, y) => {
    const win = get().windows[id];
    if (!win || win.maximized) return;
    set((s) => ({
      windows: {
        ...s.windows,
        [id]: {
          ...win,
          width: Math.max(200, width),
          height: Math.max(120, height),
          x: x ?? win.x,
          y: y ?? win.y,
        },
      },
    }));
  },

  snapWindow: (id, snap) => {
    const win = get().windows[id];
    if (!win) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight - MENU_BAR_HEIGHT;
    if (snap === 'maximize') {
      get().toggleMaximize(id);
      return;
    }
    set((s) => ({
      windows: {
        ...s.windows,
        [id]: {
          ...win,
          prevX: win.x,
          prevY: win.y,
          prevWidth: win.width,
          prevHeight: win.height,
          x: snap === 'left' ? 0 : snap === 'right' ? vw / 2 : 0,
          y: snap === 'top' ? 0 : 0,
          width: snap === 'left' ? vw / 2 : snap === 'right' ? vw / 2 : vw,
          height: snap === 'top' ? vh : vh,
          maximized: snap === 'top',
          focused: true,
        },
      },
    }));
  },

  setWindowData: (id, data) => {
    const win = get().windows[id];
    if (!win) return;
    set((s) => ({
      windows: { ...s.windows, [id]: { ...win, data } },
    }));
  },

  getWindowsForSpace: (spaceId) =>
    Object.values(get().windows).filter((w) => w.spaceId === spaceId),

  getWindowsForApp: (appId) =>
    Object.values(get().windows).filter((w) => w.appId === appId),

  isAppRunning: (appId) =>
    Object.values(get().windows).some((w) => w.appId === appId),

  isWindowFocused: (id) => get().windows[id]?.focused ?? false,

  getFocusedWindow: () => {
    const wins = Object.values(get().windows);
    return wins.find((w) => w.focused) ?? null;
  },

  closeAllForApp: (appId) => {
    set((s) => {
      const newWindows = { ...s.windows };
      Object.entries(newWindows).forEach(([id, w]) => {
        if (w.appId === appId) delete newWindows[id];
      });
      return { windows: newWindows };
    });
  },
}));
