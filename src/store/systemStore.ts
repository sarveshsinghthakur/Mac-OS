import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SystemState, User, Notification, AppId } from '@/types';

const DEFAULT_USER: User = {
  id: 'user-1',
  name: 'user',
  fullName: 'User',
  avatar: 'gradient-blue',
};

const GUEST_USER: User = {
  id: 'guest',
  name: 'guest',
  fullName: 'Guest',
  avatar: 'gradient-purple',
};

interface SystemActions {
  setBooted: (booted: boolean) => void;
  setLocked: (locked: boolean) => void;
  setShuttingDown: (shuttingDown: boolean) => void;
  setSleeping: (sleeping: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleWifi: () => void;
  toggleBluetooth: () => void;
  toggleAirdrop: () => void;
  toggleDnd: () => void;
  setBrightness: (value: number) => void;
  setVolume: (value: number) => void;
  setSpotlightOpen: (open: boolean) => void;
  setLaunchpadOpen: (open: boolean) => void;
  setMissionControlOpen: (open: boolean) => void;
  setControlCenterOpen: (open: boolean) => void;
  setNotificationCenterOpen: (open: boolean) => void;
  setActiveSpace: (spaceId: string) => void;
  switchUser: (userId: string) => void;
  setReduceMotion: (value: boolean) => void;
  setTransparency: (value: boolean) => void;
  reset: () => void;
}

type SystemStore = SystemState & SystemActions;

const initialState: SystemState = {
  booted: false,
  locked: false,
  shuttingDown: false,
  sleeping: false,
  theme: 'dark',
  accentColor: 'blue',
  reduceMotion: false,
  transparency: true,
  currentUser: DEFAULT_USER,
  availableUsers: [DEFAULT_USER, GUEST_USER],
  bluetoothOn: true,
  wifiOn: true,
  airdropOn: false,
  dnd: false,
  brightness: 80,
  volume: 60,
  spotlightOpen: false,
  launchpadOpen: false,
  missionControlOpen: false,
  controlCenterOpen: false,
  notificationCenterOpen: false,
  activeSpaceId: 'space-1',
};

export const useSystemStore = create<SystemStore>()(
  persist(
    (set) => ({
      ...initialState,
      setBooted: (booted) => set({ booted }),
      setLocked: (locked) => set({ locked }),
      setShuttingDown: (shuttingDown) => set({ shuttingDown }),
      setSleeping: (sleeping) => set({ sleeping }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setTheme: (theme) => set({ theme }),
      toggleWifi: () => set((state) => ({ wifiOn: !state.wifiOn })),
      toggleBluetooth: () => set((state) => ({ bluetoothOn: !state.bluetoothOn })),
      toggleAirdrop: () => set((state) => ({ airdropOn: !state.airdropOn })),
      toggleDnd: () => set((state) => ({ dnd: !state.dnd })),
      setBrightness: (value) => set({ brightness: value }),
      setVolume: (value) => set({ volume: value }),
      setSpotlightOpen: (open) => set({ spotlightOpen: open }),
      setLaunchpadOpen: (open) => set({ launchpadOpen: open }),
      setMissionControlOpen: (open) => set({ missionControlOpen: open }),
      setControlCenterOpen: (open) => set({ controlCenterOpen: open }),
      setNotificationCenterOpen: (open) => set({ notificationCenterOpen: open }),
      setActiveSpace: (spaceId) => set({ activeSpaceId: spaceId }),
      switchUser: (userId) =>
        set((state) => {
          const user = state.availableUsers.find((u) => u.id === userId);
          return user ? { currentUser: user, locked: true } : state;
        }),
      setReduceMotion: (value) => set({ reduceMotion: value }),
      setTransparency: (value) => set({ transparency: value }),
      reset: () =>
        set((s) => ({ ...initialState, booted: s.booted, locked: s.locked })),
    }),
    {
      name: 'macos-system',
      partialize: (state) => ({
        theme: state.theme,
        accentColor: state.accentColor,
        reduceMotion: state.reduceMotion,
        transparency: state.transparency,
        brightness: state.brightness,
        volume: state.volume,
        bluetoothOn: state.bluetoothOn,
        wifiOn: state.wifiOn,
        airdropOn: state.airdropOn,
        dnd: state.dnd,
        currentUser: state.currentUser,
      }),
    }
  )
);

interface NotificationState {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  removeNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  dismiss: (id: string) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [
    {
      id: 'n1',
      appId: 'app-store' as AppId,
      title: 'Updates available',
      message: '5 apps have updates ready to install.',
      timestamp: Date.now() - 1000 * 60 * 30,
      read: false,
    },
    {
      id: 'n2',
      appId: 'calendar' as AppId,
      title: 'Meeting in 30 minutes',
      message: 'Quarterly review with the design team.',
      timestamp: Date.now() - 1000 * 60 * 60,
      read: false,
    },
    {
      id: 'n3',
      appId: 'messages' as AppId,
      title: 'Alex',
      message: 'Hey, are you free for a quick call?',
      timestamp: Date.now() - 1000 * 60 * 60 * 2,
      read: true,
    },
  ],
  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          ...notification,
          id: `n-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          timestamp: Date.now(),
          read: false,
        },
        ...state.notifications,
      ],
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),
  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
  clearAll: () => set({ notifications: [] }),
  dismiss: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
