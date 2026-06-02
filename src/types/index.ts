export type AppId =
  | 'finder'
  | 'safari'
  | 'mail'
  | 'messages'
  | 'maps'
  | 'music'
  | 'photos'
  | 'calendar'
  | 'notes'
  | 'reminders'
  | 'contacts'
  | 'calculator'
  | 'terminal'
  | 'textedit'
  | 'preview'
  | 'app-store'
  | 'system-settings'
  | 'activity-monitor'
  | 'chess'
  | 'books'
  | 'podcasts'
  | 'facetime'
  | 'voice-memos'
  | 'weather'
  | 'about-this-mac'
  | 'trash';

export type AppCategory = 'productivity' | 'creativity' | 'utilities' | 'communication' | 'entertainment' | 'system' | 'other';

export interface AppDefinition {
  id: AppId;
  name: string;
  icon: string;
  category: AppCategory;
  dockable: boolean;
  defaultSize?: { width: number; height: number };
  minSize?: { width: number; height: number };
  resizable?: boolean;
  singleton?: boolean;
  description?: string;
}

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  prevX?: number;
  prevY?: number;
  prevWidth?: number;
  prevHeight?: number;
  minimized: boolean;
  maximized: boolean;
  focused: boolean;
  zIndex: number;
  resizable: boolean;
  spaceId: string;
  data?: unknown;
}

export interface Space {
  id: string;
  name: string;
  wallpaper: string;
  windowIds: string[];
}

export interface Notification {
  id: string;
  appId: AppId;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  icon?: string;
}

export interface User {
  id: string;
  name: string;
  fullName: string;
  avatar: string;
}

export interface SystemState {
  booted: boolean;
  locked: boolean;
  shuttingDown: boolean;
  sleeping: boolean;
  theme: 'light' | 'dark';
  accentColor: string;
  reduceMotion: boolean;
  transparency: boolean;
  currentUser: User;
  availableUsers: User[];
  bluetoothOn: boolean;
  wifiOn: boolean;
  airdropOn: boolean;
  dnd: boolean;
  brightness: number;
  volume: number;
  spotlightOpen: boolean;
  launchpadOpen: boolean;
  missionControlOpen: boolean;
  controlCenterOpen: boolean;
  notificationCenterOpen: boolean;
  activeSpaceId: string;
}

export type ContextMenuType = 'desktop' | 'dock' | 'file' | 'app' | null;

export interface ContextMenuItem {
  label?: string;
  shortcut?: string;
  action?: () => void;
  separator?: boolean;
  disabled?: boolean;
  submenu?: ContextMenuItem[];
  destructive?: boolean;
}

export interface ContextMenuState {
  type: ContextMenuType;
  x: number;
  y: number;
  items: ContextMenuItem[];
  payload?: unknown;
}
