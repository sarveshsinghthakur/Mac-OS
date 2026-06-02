import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ContextMenuState, ContextMenuItem, AppId } from '@/types';
import { DEFAULT_DOCK_APPS, DEFAULT_APPS } from '@/constants/apps';
import { useSystemStore } from './systemStore';
import { useWindowStore } from './windowStore';

interface DockStore {
  pinnedApps: string[];
  recentApps: string[];
  setPinned: (apps: string[]) => void;
  pinApp: (appId: string) => void;
  unpinApp: (appId: string) => void;
  addRecent: (appId: string) => void;
  removeRecent: (appId: string) => void;
  clearRecent: () => void;
  reorderPinned: (from: number, to: number) => void;
}

export const useDockStore = create<DockStore>()(
  persist(
    (set) => ({
      pinnedApps: DEFAULT_DOCK_APPS,
      recentApps: [],
      setPinned: (apps) => set({ pinnedApps: apps }),
      pinApp: (appId) =>
        set((state) =>
          state.pinnedApps.includes(appId)
            ? state
            : { pinnedApps: [...state.pinnedApps, appId] }
        ),
      unpinApp: (appId) =>
        set((state) => ({ pinnedApps: state.pinnedApps.filter((id) => id !== appId) })),
      addRecent: (appId) =>
        set((state) => {
          const filtered = state.recentApps.filter((id) => id !== appId);
          return { recentApps: [appId, ...filtered].slice(0, 5) };
        }),
      removeRecent: (appId) =>
        set((state) => ({ recentApps: state.recentApps.filter((id) => id !== appId) })),
      clearRecent: () => set({ recentApps: [] }),
      reorderPinned: (from, to) =>
        set((state) => {
          const newPinned = [...state.pinnedApps];
          const [moved] = newPinned.splice(from, 1);
          newPinned.splice(to, 0, moved);
          return { pinnedApps: newPinned };
        }),
    }),
    { name: 'macos-dock' }
  )
);

interface ContextMenuStore {
  menu: ContextMenuState | null;
  open: (menu: ContextMenuState) => void;
  close: () => void;
}

export const useContextMenuStore = create<ContextMenuStore>((set) => ({
  menu: null,
  open: (menu) => set({ menu }),
  close: () => set({ menu: null }),
}));

export const buildDockContextMenu = (appId: AppId): ContextMenuItem[] => {
  const def = DEFAULT_APPS.find((a) => a.id === appId);
  if (!def) return [];

  const pinned = useDockStore.getState().pinnedApps.includes(appId);
  const dockStore = useDockStore.getState();
  const windowStore = useWindowStore.getState();

  return [
    {
      label: 'Open',
      action: () => {
        windowStore.openWindow(appId);
        dockStore.addRecent(appId);
      },
    },
    {
      label: 'Show in Finder',
      disabled: appId !== 'finder',
      action: () => {
        windowStore.openWindow('finder');
      },
    },
    { separator: true },
    {
      label: pinned ? 'Remove from Dock' : 'Keep in Dock',
      action: () => {
        if (pinned) dockStore.unpinApp(appId);
        else dockStore.pinApp(appId);
      },
    },
    {
      label: 'Options',
      submenu: [
        { label: 'Open at Login', disabled: true },
        { label: 'Show in Finder', disabled: appId === 'finder' },
        { label: 'Hide', disabled: true },
        { separator: true },
        { label: 'Quit', shortcut: '⌘Q', action: () => windowStore.closeAllForApp(appId) },
      ],
    },
  ];
};

export const buildDesktopContextMenu = (): ContextMenuItem[] => {
  const system = useSystemStore.getState();
  return [
    {
      label: 'New Folder',
      shortcut: '⇧⌘N',
      action: () => console.log('new folder'),
    },
    {
      label: 'Get Info',
      action: () => console.log('get info'),
    },
    { separator: true },
    {
      label: 'Change Wallpaper...',
      action: () => system.setMissionControlOpen(false),
    },
    { separator: true },
    {
      label: 'Show View Options',
      action: () => console.log('view options'),
    },
    {
      label: 'Use Stacks',
      action: () => console.log('use stacks'),
    },
    {
      label: 'Sort By',
      submenu: [
        { label: 'Name' },
        { label: 'Kind' },
        { label: 'Date Added' },
        { label: 'Size' },
        { label: 'Tags' },
      ],
    },
    { separator: true },
    {
      label: 'Clean Up',
      action: () => console.log('clean up'),
    },
  ];
};
