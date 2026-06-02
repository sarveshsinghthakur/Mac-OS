import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Space } from '@/types';

interface DesktopStore {
  spaces: Space[];
  activeSpaceId: string;
  wallpaper: string;
  setWallpaper: (wallpaper: string) => void;
  addSpace: () => void;
  removeSpace: (id: string) => void;
  setActiveSpace: (id: string) => void;
  moveWindowToSpace: (windowId: string, spaceId: string) => void;
  renameSpace: (id: string, name: string) => void;
  setSpaceWallpaper: (id: string, wallpaper: string) => void;
}

const generateId = () => `space-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const defaultSpaces: Space[] = [
  { id: 'space-1', name: 'Desktop 1', wallpaper: 'sequoia-dark', windowIds: [] },
  { id: 'space-2', name: 'Desktop 2', wallpaper: 'sequoia-light', windowIds: [] },
];

export const useDesktopStore = create<DesktopStore>()(
  persist(
    (set) => ({
      spaces: defaultSpaces,
      activeSpaceId: 'space-1',
      wallpaper: 'sequoia-dark',
      setWallpaper: (wallpaper) => set({ wallpaper }),
      addSpace: () =>
        set((state) => {
          const newSpace: Space = {
            id: generateId(),
            name: `Desktop ${state.spaces.length + 1}`,
            wallpaper: state.wallpaper,
            windowIds: [],
          };
          return { spaces: [...state.spaces, newSpace] };
        }),
      removeSpace: (id) =>
        set((state) => {
          if (state.spaces.length <= 1) return state;
          const newSpaces = state.spaces.filter((s) => s.id !== id);
          return {
            spaces: newSpaces,
            activeSpaceId:
              state.activeSpaceId === id ? newSpaces[0].id : state.activeSpaceId,
          };
        }),
      setActiveSpace: (id) => set({ activeSpaceId: id }),
      moveWindowToSpace: (windowId, spaceId) =>
        set((state) => ({
          spaces: state.spaces.map((s) => ({
            ...s,
            windowIds:
              s.id === spaceId
                ? [...new Set([...s.windowIds, windowId])]
                : s.windowIds.filter((id) => id !== windowId),
          })),
        })),
      renameSpace: (id, name) =>
        set((state) => ({
          spaces: state.spaces.map((s) => (s.id === id ? { ...s, name } : s)),
        })),
      setSpaceWallpaper: (id, wallpaper) =>
        set((state) => ({
          spaces: state.spaces.map((s) => (s.id === id ? { ...s, wallpaper } : s)),
        })),
    }),
    {
      name: 'macos-desktop',
      partialize: (state) => ({ spaces: state.spaces, wallpaper: state.wallpaper }),
    }
  )
);
