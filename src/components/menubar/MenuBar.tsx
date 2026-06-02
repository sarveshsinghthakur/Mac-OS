import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemStore, useNotificationStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { useDockStore } from '@/store/uiStores';
import { useDesktopStore } from '@/store/desktopStore';
import { cn } from '@/utils';
import { WALLPAPERS } from '@/components/wallpaper/Wallpaper';

interface MenuBarProps {
  className?: string;
}

interface MenuItem {
  label: string;
  shortcut?: string;
  action?: () => void;
  disabled?: boolean;
  separator?: boolean;
  checked?: boolean;
  submenu?: MenuItem[];
}

const buildAppleMenu = (): MenuItem[] => [
  { label: 'About This Mac', action: () => useWindowStore.getState().openWindow('about-this-mac') },
  { separator: true, label: '' },
  { label: 'System Settings...', action: () => useWindowStore.getState().openWindow('system-settings') },
  { label: 'App Store...', action: () => useWindowStore.getState().openWindow('app-store') },
  { separator: true, label: '' },
  { label: 'Recent Items', submenu: [
    { label: 'Documents', disabled: true },
    { label: 'Applications' },
    { label: 'Servers', disabled: true },
  ] },
  { separator: true, label: '' },
  { label: 'Force Quit...', shortcut: '⌥⌘⎋', action: () => useWindowStore.getState().openWindow('activity-monitor') },
  { separator: true, label: '' },
  { label: 'Sleep', action: () => useSystemStore.getState().setSleeping(true) },
  { label: 'Restart...', action: () => {
    useSystemStore.getState().setShuttingDown(true);
    setTimeout(() => {
      useSystemStore.getState().setShuttingDown(false);
      useSystemStore.getState().setBooted(false);
      setTimeout(() => useSystemStore.getState().setBooted(true), 200);
    }, 1500);
  } },
  { label: 'Shut Down...', action: () => {
    useSystemStore.getState().setShuttingDown(true);
  } },
  { separator: true, label: '' },
  { label: 'Lock Screen', shortcut: '⌃⌘Q', action: () => useSystemStore.getState().setLocked(true) },
  { label: 'Log Out User...', shortcut: '⇧⌘Q', action: () => useSystemStore.getState().setLocked(true) },
];

const APP_MENUS: Record<string, MenuItem[]> = {
  default: [
    { label: 'File', submenu: [
      { label: 'New', shortcut: '⌘N' },
      { label: 'Open...', shortcut: '⌘O' },
      { label: 'Open Recent', submenu: [{ label: 'Clear Menu', disabled: true }] },
      { separator: true, label: '' },
      { label: 'Close Window', shortcut: '⌘W' },
    ] },
    { label: 'Edit', submenu: [
      { label: 'Undo', shortcut: '⌘Z' },
      { label: 'Redo', shortcut: '⇧⌘Z' },
      { separator: true, label: '' },
      { label: 'Cut', shortcut: '⌘X' },
      { label: 'Copy', shortcut: '⌘C' },
      { label: 'Paste', shortcut: '⌘V' },
      { label: 'Select All', shortcut: '⌘A' },
    ] },
    { label: 'View', submenu: [
      { label: 'Enter Full Screen', shortcut: '⌃⌘F' },
    ] },
    { label: 'Window', submenu: [
      { label: 'Minimize', shortcut: '⌘M' },
      { label: 'Zoom' },
      { separator: true, label: '' },
      { label: 'Bring All to Front' },
    ] },
    { label: 'Help', submenu: [{ label: 'macOS Help' }] },
  ],
};

export const MenuBar: React.FC<MenuBarProps> = ({ className }) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [clockPanel, setClockPanel] = useState(false);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [notificationPanel, setNotificationPanel] = useState(false);
  const theme = useSystemStore((s) => s.theme);
  const currentUser = useSystemStore((s) => s.currentUser);
  const setSpotlightOpen = useSystemStore((s) => s.setSpotlightOpen);
  const setLaunchpadOpen = useSystemStore((s) => s.setLaunchpadOpen);
  const setMissionControlOpen = useSystemStore((s) => s.setMissionControlOpen);
  const setSystemTheme = useSystemStore((s) => s.setTheme);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onClick = () => {
      setOpenMenu(null);
      setClockPanel(false);
      setControlCenterOpen(false);
      setNotificationPanel(false);
    };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, []);

  return (
    <>
      <div
        className={cn(
          'absolute top-0 left-0 right-0 h-6 flex items-center justify-between px-2 z-[7000] text-xs font-medium select-none',
          theme === 'dark'
            ? 'bg-black/30 text-white'
            : 'bg-white/40 text-gray-900',
          className
        )}
        style={{
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center h-full">
          <AppleMenu open={openMenu === 'apple'} onToggle={() => setOpenMenu(openMenu === 'apple' ? null : 'apple')} />
          <AppMenus
            openMenu={openMenu}
            setOpenMenu={setOpenMenu}
            menus={APP_MENUS.default}
            theme={theme}
          />
        </div>

        <div className="flex items-center h-full gap-0">
          <StatusIcon
            icon="battery"
            tooltip="Battery: 87%"
            onClick={(e) => { e.stopPropagation(); setOpenMenu(null); setClockPanel(false); setControlCenterOpen(false); setNotificationPanel(false); }}
            theme={theme}
          />
          <StatusIcon
            icon="wifi"
            tooltip="Wi-Fi"
            onClick={(e) => { e.stopPropagation(); setOpenMenu(null); setClockPanel(false); setControlCenterOpen(false); setNotificationPanel(false); }}
            theme={theme}
            active={useSystemStore((s) => s.wifiOn)}
          />
          <StatusIcon
            icon="spotlight"
            tooltip="Spotlight"
            onClick={(e) => { e.stopPropagation(); setSpotlightOpen(true); }}
            theme={theme}
          />
          <StatusIcon
            icon="control"
            tooltip="Control Center"
            onClick={(e) => { e.stopPropagation(); setOpenMenu(null); setClockPanel(false); setNotificationPanel(false); setControlCenterOpen(!controlCenterOpen); }}
            theme={theme}
            active={controlCenterOpen}
          />
          <DateTimeButton
            time={time}
            theme={theme}
            active={clockPanel}
            onClick={(e) => { e.stopPropagation(); setOpenMenu(null); setControlCenterOpen(false); setNotificationPanel(false); setClockPanel(!clockPanel); }}
          />
          <StatusIcon
            icon="notification"
            tooltip="Notification Center"
            onClick={(e) => { e.stopPropagation(); setOpenMenu(null); setClockPanel(false); setControlCenterOpen(false); setNotificationPanel(!notificationPanel); }}
            theme={theme}
            active={notificationPanel}
          />
        </div>
      </div>

      <AnimatePresence>
        {clockPanel && (
          <ClockPanel
            time={time}
            onClose={() => setClockPanel(false)}
            theme={theme}
            onWallpaperClick={() => useSystemStore.getState().setMissionControlOpen(true)}
          />
        )}
        {controlCenterOpen && (
          <ControlCenter onClose={() => setControlCenterOpen(false)} theme={theme} />
        )}
        {notificationPanel && (
          <NotificationCenter onClose={() => setNotificationPanel(false)} theme={theme} />
        )}
      </AnimatePresence>
    </>
  );
};

const AppleMenu: React.FC<{ open: boolean; onToggle: (e: React.MouseEvent) => void }> = ({
  open,
  onToggle,
}) => {
  return (
    <div className="relative h-full flex items-center">
      <button
        onClick={(e) => { e.stopPropagation(); onToggle(e); }}
        className={cn(
          'h-full px-3 flex items-center justify-center transition-colors',
          open ? 'bg-blue-500 text-white' : 'hover:bg-white/15'
        )}
      >
        <AppleIcon />
      </button>
      <AnimatePresence>
        {open && <DropdownMenu items={buildAppleMenu()} width={280} onClose={() => {}} />}
      </AnimatePresence>
    </div>
  );
};

const AppleIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 170 170" xmlns="http://www.w3.org/2000/svg">
    <path
      fill="currentColor"
      d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.197-2.12-9.973-3.17-14.34-3.17-4.58 0-9.492 1.05-14.746 3.17-5.262 2.13-9.501 3.24-12.742 3.35-4.929 0.21-9.842-1.96-14.746-6.52-3.13-2.73-7.045-7.41-11.735-14.04-5.032-7.08-9.169-15.29-12.41-24.65-3.471-10.11-5.211-19.9-5.211-29.378 0-10.857 2.346-20.221 7.045-28.068 3.693-6.303 8.606-11.275 14.755-14.925s12.793-5.51 19.948-5.629c3.915 0 9.049 1.211 15.429 3.591 6.362 2.388 10.447 3.599 12.238 3.599 1.339 0 5.877-1.416 13.57-4.239 7.275-2.618 13.415-3.702 18.445-3.275 13.63 1.1 23.87 6.473 30.68 16.153-12.19 7.386-18.22 17.731-18.1 31.002 0.11 10.337 3.86 18.939 11.23 25.769 3.34 3.17 7.07 5.62 11.22 7.36-0.9 2.61-1.85 5.11-2.86 7.51z"
    />
  </svg>
);

const AppMenus: React.FC<{
  openMenu: string | null;
  setOpenMenu: (name: string | null) => void;
  menus: MenuItem[];
  theme: 'light' | 'dark';
}> = ({ openMenu, setOpenMenu, menus, theme }) => {
  const focusedWindow = useWindowStore((s) => Object.values(s.windows).find((w) => w.focused));
  const activeApp = focusedWindow?.appId ?? 'finder';

  return (
    <div className="flex items-center h-full">
      {menus.map((menu, i) => {
        const label = i === 0 ? (activeApp === 'finder' ? 'Finder' : activeApp.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')) : menu.label;
        return (
          <div key={i} className="relative h-full flex items-center">
            <button
              onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === label ? null : label); }}
              className={cn(
                'h-full px-3 flex items-center transition-colors text-xs font-medium',
                openMenu === label ? 'bg-blue-500 text-white' : `hover:bg-white/15 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`
              )}
            >
              {label}
            </button>
            <AnimatePresence>
              {openMenu === label && menu.submenu && (
                <DropdownMenu
                  items={menu.submenu}
                  width={260}
                  onClose={() => {}}
                />
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

const DropdownMenu: React.FC<{ items: MenuItem[]; width?: number; onClose: () => void }> = ({
  items,
  width = 260,
  onClose,
}) => {
  const [submenu, setSubmenu] = useState<number | null>(null);
  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className="absolute top-full left-0 mt-0 py-1 rounded-lg shadow-2xl border border-white/15 min-w-fit"
      style={{
        width,
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        background: 'rgba(40, 40, 42, 0.7)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {items.map((item, i) => (
        <div
          key={i}
          className="relative"
          onMouseEnter={() => item.submenu && setSubmenu(i)}
        >
          {item.separator ? (
            <div className="h-px bg-white/10 mx-2 my-1" />
          ) : (
            <button
              onClick={() => {
                if (item.action) item.action();
                onClose();
              }}
              disabled={item.disabled}
              className={cn(
                'w-full px-3 py-1 flex items-center justify-between gap-8 text-white text-xs transition-colors',
                item.disabled ? 'opacity-40' : 'hover:bg-blue-500'
              )}
            >
              <span className="flex items-center gap-2">
                {item.checked !== undefined && (
                  <span className="w-3">{item.checked ? '✓' : ''}</span>
                )}
                {item.label}
              </span>
              {item.shortcut && (
                <span className="opacity-60 text-[11px]">{item.shortcut}</span>
              )}
              {item.submenu && <span className="opacity-60 text-[10px]">▸</span>}
            </button>
          )}
          {item.submenu && submenu === i && (
            <div
              className="absolute left-full top-0 ml-1 py-1 rounded-lg shadow-2xl border border-white/15 min-w-[200px]"
              style={{
                backdropFilter: 'blur(40px) saturate(180%)',
                WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                background: 'rgba(40, 40, 42, 0.7)',
              }}
            >
              {item.submenu.map((sub, j) => (
                <button
                  key={j}
                  disabled={sub.disabled}
                  onClick={() => { sub.action?.(); onClose(); }}
                  className={cn(
                    'w-full px-3 py-1 flex items-center justify-between text-white text-xs transition-colors',
                    sub.disabled ? 'opacity-40' : 'hover:bg-blue-500'
                  )}
                >
                  <span>{sub.label}</span>
                  {sub.shortcut && (
                    <span className="opacity-60 text-[11px]">{sub.shortcut}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </motion.div>
  );
};

const StatusIcon: React.FC<{
  icon: 'battery' | 'wifi' | 'spotlight' | 'control' | 'notification';
  tooltip: string;
  onClick: (e: React.MouseEvent) => void;
  theme: 'light' | 'dark';
  active?: boolean;
}> = ({ icon, tooltip, onClick, theme, active }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'h-full px-2 flex items-center justify-center transition-colors',
        active ? 'bg-white/20' : `hover:bg-white/15 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`
      )}
      title={tooltip}
    >
      {icon === 'battery' && (
        <svg width="22" height="14" viewBox="0 0 22 14" fill="none">
          <rect x="0.5" y="1.5" width="18" height="11" rx="2.5" stroke="currentColor" opacity="0.5" />
          <rect x="2" y="3" width="13" height="8" rx="1" fill="currentColor" />
          <rect x="19.5" y="4.5" width="1.5" height="5" rx="0.5" fill="currentColor" opacity="0.5" />
        </svg>
      )}
      {icon === 'wifi' && (
        <svg width="16" height="14" viewBox="0 0 16 14" fill="currentColor">
          <path d="M8 13.5a1.25 1.25 0 100-2.5 1.25 1.25 0 000 2.5z" />
          <path d="M2.5 6.8a1 1 0 011.4 0 5.84 5.84 0 018.2 0 1 1 0 101.4-1.4 7.84 7.84 0 00-11 0 1 1 0 000 1.4z" opacity="0.85" />
          <path d="M.3 4.4a1 1 0 011.4 0 9.34 9.34 0 0112.6 0 1 1 0 001.4-1.4 11.34 11.34 0 00-15.4 0 1 1 0 000 1.4z" opacity="0.7" />
        </svg>
      )}
      {icon === 'spotlight' && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.5" y2="16.5" />
        </svg>
      )}
      {icon === 'control' && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      )}
      {icon === 'notification' && (
        <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor">
          <path d="M3 5a4 4 0 018 0v3l1.5 3h-11L3 8V5z" opacity="0.85" />
          <path d="M5.5 12.5a1.5 1.5 0 003 0" fill="currentColor" />
        </svg>
      )}
    </button>
  );
};

const DateTimeButton: React.FC<{
  time: Date;
  theme: 'light' | 'dark';
  active: boolean;
  onClick: (e: React.MouseEvent) => void;
}> = ({ time, theme, active, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'h-full px-3 flex items-center text-xs font-medium transition-colors',
        active ? 'bg-white/20' : `hover:bg-white/15 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`
      )}
    >
      {time.toLocaleDateString('en-US', { weekday: 'short' })} {time.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })}
    </button>
  );
};

const ClockPanel: React.FC<{
  time: Date;
  onClose: () => void;
  theme: 'light' | 'dark';
  onWallpaperClick: () => void;
}> = ({ time, onClose, theme, onWallpaperClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="absolute top-7 right-12 w-72 rounded-2xl shadow-2xl border border-white/15 overflow-hidden z-[7001]"
      style={{
        backdropFilter: 'blur(60px) saturate(180%)',
        WebkitBackdropFilter: 'blur(60px) saturate(180%)',
        background: 'rgba(40, 40, 42, 0.75)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-4 text-center border-b border-white/10">
        <div className="text-white text-4xl font-extralight tabular-nums">
          {time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false })}
        </div>
        <div className="text-white/60 text-sm mt-1">
          {time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px bg-white/5">
        <button className="bg-white/5 hover:bg-white/10 p-4 flex flex-col items-center gap-2 transition-colors">
          <div className="w-8 h-8 rounded-full bg-blue-500/30 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <rect x="3" y="3" width="18" height="18" rx="2" />
            </svg>
          </div>
          <span className="text-white/80 text-xs">Reminders</span>
          <span className="text-white text-2xl font-extralight">3</span>
        </button>
        <button className="bg-white/5 hover:bg-white/10 p-4 flex flex-col items-center gap-2 transition-colors">
          <div className="w-8 h-8 rounded-full bg-blue-500/30 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <circle cx="12" cy="12" r="10" />
            </svg>
          </div>
          <span className="text-white/80 text-xs">Calendar</span>
          <span className="text-white text-2xl font-extralight">{time.getDate()}</span>
        </button>
      </div>
      <div className="p-2 flex justify-center border-t border-white/10">
        <button
          onClick={onWallpaperClick}
          className="px-3 py-1.5 rounded-md text-white/70 text-xs hover:bg-white/10 transition-colors"
        >
          Change Wallpaper...
        </button>
      </div>
    </motion.div>
  );
};

const ControlCenter: React.FC<{ onClose: () => void; theme: 'light' | 'dark' }> = ({ onClose, theme }) => {
  const {
    wifiOn, bluetoothOn, airdropOn, dnd, brightness, volume,
    toggleWifi, toggleBluetooth, toggleAirdrop, toggleDnd,
    setBrightness, setVolume, setTheme, theme: sysTheme,
  } = useSystemStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="absolute top-7 right-2 w-80 rounded-2xl shadow-2xl border border-white/15 overflow-hidden z-[7001]"
      style={{
        backdropFilter: 'blur(60px) saturate(180%)',
        WebkitBackdropFilter: 'blur(60px) saturate(180%)',
        background: 'rgba(40, 40, 42, 0.75)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="grid grid-cols-2 gap-2 p-2">
        <div className="col-span-2 grid grid-cols-3 gap-2">
          <CCButton
            icon="wifi"
            label="Wi-Fi"
            active={wifiOn}
            onClick={toggleWifi}
            activeColor="bg-blue-500"
          />
          <CCButton
            icon="bluetooth"
            label="Bluetooth"
            active={bluetoothOn}
            onClick={toggleBluetooth}
            activeColor="bg-blue-500"
          />
          <CCButton
            icon="airdrop"
            label="AirDrop"
            active={airdropOn}
            onClick={toggleAirdrop}
            activeColor="bg-blue-500"
          />
        </div>
        <SliderCard icon="sun" value={brightness} onChange={setBrightness} label="Display" />
        <SliderCard icon="speaker" value={volume} onChange={setVolume} label="Sound" />
        <div className="col-span-2 bg-white/5 rounded-xl p-2.5 flex items-center justify-between">
          <span className="text-white text-sm">Stage Manager</span>
          <Toggle on={false} />
        </div>
        <div className="col-span-2 bg-white/5 rounded-xl p-2.5 flex items-center justify-between">
          <span className="text-white text-sm">Screen Mirroring</span>
          <span className="text-white/50 text-xs">Off</span>
        </div>
        <div className="col-span-2 bg-white/5 rounded-xl p-2.5 flex items-center justify-between">
          <span className="text-white text-sm">Focus</span>
          <Toggle on={dnd} onChange={toggleDnd} />
        </div>
        <div className="col-span-2 bg-white/5 rounded-xl p-2.5 flex items-center justify-between">
          <span className="text-white text-sm">Dark Mode</span>
          <Toggle on={sysTheme === 'dark'} onChange={() => setTheme(sysTheme === 'dark' ? 'light' : 'dark')} />
        </div>
        <div className="col-span-2 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-sm py-2 rounded-xl transition-colors font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const CCButton: React.FC<{
  icon: 'wifi' | 'bluetooth' | 'airdrop';
  label: string;
  active: boolean;
  onClick: () => void;
  activeColor: string;
}> = ({ icon, label, active, onClick, activeColor }) => {
  return (
    <button
      onClick={onClick}
      className={`aspect-square rounded-xl p-2 flex flex-col items-center justify-center gap-1 transition-colors ${
        active ? `${activeColor} text-white` : 'bg-white/5 hover:bg-white/10 text-white/80'
      }`}
    >
      {icon === 'wifi' && (
        <svg width="20" height="20" viewBox="0 0 16 14" fill="currentColor">
          <path d="M8 13.5a1.25 1.25 0 100-2.5 1.25 1.25 0 000 2.5z" />
          <path d="M2.5 6.8a1 1 0 011.4 0 5.84 5.84 0 018.2 0 1 1 0 101.4-1.4 7.84 7.84 0 00-11 0 1 1 0 000 1.4z" opacity="0.85" />
          <path d="M0.3 4.4a1 1 0 011.4 0 9.34 9.34 0 0112.6 0 1 1 0 001.4-1.4 11.34 11.34 0 00-15.4 0 1 1 0 000 1.4z" opacity="0.7" />
        </svg>
      )}
      {icon === 'bluetooth' && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.5 6.5l11 11L12 23V1l5.5 5.5-11 11" />
        </svg>
      )}
      {icon === 'airdrop' && (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 16a7 7 0 1114 0M8.5 12.5a3.5 3.5 0 017 0M12 20l-3-3m3 3l3-3m-3 3V14" />
        </svg>
      )}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
};

const SliderCard: React.FC<{
  icon: 'sun' | 'speaker';
  value: number;
  onChange: (v: number) => void;
  label: string;
}> = ({ icon, value, onChange, label }) => {
  return (
    <div className="col-span-2 bg-white/5 rounded-xl p-3 flex items-center gap-3">
      {icon === 'sun' ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-white">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-white">
          <path d="M3 9v6h4l5 5V4L7 9H3z" />
          <path d="M16 7a5 5 0 010 10" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      )}
      <div className="flex-1">
        <div className="text-white/60 text-[10px]">{label}</div>
        <div className="h-1 bg-white/20 rounded-full mt-1 relative">
          <div
            className="h-full bg-white rounded-full"
            style={{ width: `${value}%` }}
          />
          <input
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

const Toggle: React.FC<{ on: boolean; onChange?: () => void }> = ({ on, onChange }) => (
  <button
    onClick={onChange}
    className={`w-9 h-5 rounded-full transition-colors ${on ? 'bg-green-500' : 'bg-white/20'} relative`}
  >
    <div
      className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
        on ? 'translate-x-[18px]' : 'translate-x-0.5'
      }`}
    />
  </button>
);

const NotificationCenter: React.FC<{ onClose: () => void; theme: 'light' | 'dark' }> = ({ onClose, theme }) => {
  const { notifications, markAllAsRead, clearAll } = useNotificationStore();
  const [dnd, setDnd] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      className="absolute top-7 right-2 bottom-2 w-96 rounded-2xl shadow-2xl border border-white/15 overflow-hidden z-[7001] flex flex-col"
      style={{
        backdropFilter: 'blur(60px) saturate(180%)',
        WebkitBackdropFilter: 'blur(60px) saturate(180%)',
        background: 'rgba(40, 40, 42, 0.75)',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="text-white text-lg font-semibold">Notifications</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setDnd(!dnd)}
              className={`text-xs px-2 py-1 rounded ${dnd ? 'bg-white/20 text-white' : 'text-white/60 hover:bg-white/10'}`}
            >
              Do Not Disturb
            </button>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-white/40 text-sm">No new notifications</div>
        ) : (
          <div className="p-2 space-y-1">
            {notifications.map((n: any) => (
              <div
                key={n.id}
                className="p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex-shrink-0 flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="white" opacity="0.7">
                      <circle cx="12" cy="12" r="10" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="text-white text-sm font-medium">{n.title}</div>
                      {!n.read && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                    </div>
                    <div className="text-white/60 text-xs mt-0.5">{n.message}</div>
                    <div className="text-white/40 text-[10px] mt-1">
                      {timeAgo(n.timestamp)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="p-3 border-t border-white/10 flex justify-between">
        <button
          onClick={markAllAsRead}
          className="text-white/60 text-xs hover:text-white transition-colors"
        >
          Mark all as read
        </button>
        <button
          onClick={clearAll}
          className="text-white/60 text-xs hover:text-white transition-colors"
        >
          Clear all
        </button>
      </div>
    </motion.div>
  );
};

const timeAgo = (ts: number): string => {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
};
