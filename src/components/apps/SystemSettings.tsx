import { useEffect, useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { useDesktopStore } from '@/store/desktopStore';
import { Wallpaper, WALLPAPERS } from '@/components/wallpaper/Wallpaper';
import { cn } from '@/utils';

const SystemSettings: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const setTheme = useSystemStore((s) => s.setTheme);
  const accentColor = useSystemStore((s) => s.accentColor);
  const setAccentColor = (color: string) => useSystemStore.setState({ accentColor: color });
  const setTransparency = useSystemStore((s) => s.setTransparency);
  const transparency = useSystemStore((s) => s.transparency);
  const setReduceMotion = useSystemStore((s) => s.setReduceMotion);
  const reduceMotion = useSystemStore((s) => s.reduceMotion);
  const wifiOn = useSystemStore((s) => s.wifiOn);
  const toggleWifi = useSystemStore((s) => s.toggleWifi);
  const bluetoothOn = useSystemStore((s) => s.bluetoothOn);
  const toggleBluetooth = useSystemStore((s) => s.toggleBluetooth);
  const brightness = useSystemStore((s) => s.brightness);
  const setBrightness = useSystemStore((s) => s.setBrightness);
  const volume = useSystemStore((s) => s.volume);
  const setVolume = useSystemStore((s) => s.setVolume);
  const dnd = useSystemStore((s) => s.dnd);
  const toggleDnd = useSystemStore((s) => s.toggleDnd);

  const [activeCategory, setActiveCategory] = useState('appearance');
  const [search, setSearch] = useState('');

  const accentColors = [
    { name: 'Blue', value: 'blue', color: '#007AFF' },
    { name: 'Purple', value: 'purple', color: '#AF52DE' },
    { name: 'Pink', value: 'pink', color: '#FF2D55' },
    { name: 'Red', value: 'red', color: '#FF3B30' },
    { name: 'Orange', value: 'orange', color: '#FF9500' },
    { name: 'Yellow', value: 'yellow', color: '#FFCC00' },
    { name: 'Green', value: 'green', color: '#34C759' },
    { name: 'Graphite', value: 'graphite', color: '#8E8E93' },
  ];

  const categories = [
    { id: 'appearance', name: 'Appearance', icon: '🎨', badge: theme === 'dark' ? 'Dark' : 'Light' },
    { id: 'wallpaper', name: 'Wallpaper', icon: '🖼️' },
    { id: 'sound', name: 'Sound', icon: '🔊', badge: `${volume}%` },
    { id: 'notifications', name: 'Notifications', icon: '🔔' },
    { id: 'focus', name: 'Focus', icon: '🌙', badge: dnd ? 'On' : 'Off' },
    { id: 'screen-time', name: 'Screen Time', icon: '⏰' },
    { id: 'general', name: 'General', icon: '⚙️' },
    { id: 'about', name: 'About', icon: 'ℹ️' },
    { id: 'software-update', name: 'Software Update', icon: '⬆️', badge: '1' },
    { id: 'storage', name: 'Storage', icon: '💾' },
    { id: 'network', name: 'Network', icon: '📶', badge: wifiOn ? 'On' : 'Off' },
    { id: 'bluetooth', name: 'Bluetooth', icon: '📡', badge: bluetoothOn ? 'On' : 'Off' },
    { id: 'displays', name: 'Displays', icon: '🖥️' },
    { id: 'accessibility', name: 'Accessibility', icon: '♿' },
    { id: 'control-center', name: 'Control Center', icon: '🎛️' },
    { id: 'users', name: 'Users & Groups', icon: '👥' },
    { id: 'passwords', name: 'Passwords', icon: '🔑' },
    { id: 'internet-accounts', name: 'Internet Accounts', icon: '☁️' },
    { id: 'wallet', name: 'Wallet & Apple Pay', icon: '💳' },
    { id: 'keyboard', name: 'Keyboard', icon: '⌨️' },
    { id: 'mouse', name: 'Mouse', icon: '🖱️' },
    { id: 'trackpad', name: 'Trackpad', icon: '🖐️' },
    { id: 'printers', name: 'Printers & Scanners', icon: '🖨️' },
    { id: 'privacy', name: 'Privacy & Security', icon: '🔒' },
    { id: 'desktop-dock', name: 'Desktop & Dock', icon: '🪟' },
    { id: 'screensaver', name: 'Screen Saver', icon: '✨' },
  ];

  const filtered = search
    ? categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : categories;

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-[#F5F5F7] text-gray-900')}>
      <div className={cn('w-72 flex-shrink-0 border-r overflow-y-auto', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className="p-4 sticky top-0 z-10" style={{ background: theme === 'dark' ? '#1E1E20' : '#F5F5F7' }}>
          <div className={cn('flex items-center gap-2 px-2.5 h-8 rounded-md', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-60">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent outline-none text-xs"
            />
          </div>
        </div>
        <div className="pb-4">
          {filtered.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors',
                activeCategory === cat.id
                  ? 'bg-blue-500 text-white'
                  : theme === 'dark'
                  ? 'hover:bg-white/5'
                  : 'hover:bg-black/5'
              )}
            >
              <div className="w-7 h-7 flex items-center justify-center text-lg">{cat.icon}</div>
              <span className="flex-1 text-left">{cat.name}</span>
              {cat.badge && (
                <span className={cn(
                  'text-xs px-2 py-0.5 rounded-full',
                  activeCategory === cat.id
                    ? 'bg-white/20'
                    : theme === 'dark' ? 'bg-white/10' : 'bg-black/5'
                )}>
                  {cat.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {activeCategory === 'appearance' && (
          <div className="p-8 max-w-3xl">
            <h1 className="text-3xl font-semibold mb-6">Appearance</h1>
            <div className={cn('rounded-xl p-6 mb-4', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => setTheme('light')}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    theme === 'light' ? 'border-blue-500' : 'border-transparent'
                  )}
                  style={{ background: 'linear-gradient(135deg, #A3C8FF 0%, #FFD4A3 100%)' }}
                >
                  <div className="h-20 rounded-md bg-white/80 mb-2 flex items-center justify-center">
                    <div className="w-2/3 h-2 rounded bg-gray-400" />
                  </div>
                  <div className={cn('text-center text-sm font-medium', theme === 'light' ? 'text-gray-900' : 'text-white')}>Light</div>
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all',
                    theme === 'dark' ? 'border-blue-500' : 'border-transparent'
                  )}
                  style={{ background: 'linear-gradient(135deg, #1A3A5A 0%, #4A2A5A 100%)' }}
                >
                  <div className="h-20 rounded-md bg-black/60 mb-2 flex items-center justify-center">
                    <div className="w-2/3 h-2 rounded bg-white/40" />
                  </div>
                  <div className="text-center text-sm font-medium text-white">Dark</div>
                </button>
              </div>
              <div className="text-sm font-semibold mb-3">Accent color</div>
              <div className="grid grid-cols-8 gap-3">
                {accentColors.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setAccentColor(c.value)}
                    className="aspect-square rounded-full flex items-center justify-center transition-transform hover:scale-110"
                    style={{ backgroundColor: c.color }}
                    title={c.name}
                  >
                    {accentColor === c.value && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className={cn('rounded-xl p-4', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
              <SettingRow
                title="Reduce transparency"
                description="Reduce transparency of windows and menu bar"
                right={
                  <Toggle on={!transparency} onChange={() => setTransparency(!transparency)} />
                }
              />
              <SettingRow
                title="Reduce motion"
                description="Reduce movement of interface elements"
                right={
                  <Toggle on={reduceMotion} onChange={() => setReduceMotion(!reduceMotion)} />
                }
              />
            </div>
          </div>
        )}
        {activeCategory === 'wallpaper' && (
          <WallpaperSettings theme={theme} />
        )}
        {activeCategory === 'sound' && (
          <div className="p-8 max-w-3xl">
            <h1 className="text-3xl font-semibold mb-6">Sound</h1>
            <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
              <div className="text-sm font-medium mb-4">Output volume</div>
              <Slider
                value={volume}
                onChange={setVolume}
                max={100}
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 9v6h4l5 5V4L7 9H3z" />
                    <path d="M16 7a5 5 0 010 10" stroke="currentColor" strokeWidth="2" fill="none" />
                  </svg>
                }
              />
              <div className="mt-6 flex items-center justify-between text-xs opacity-60">
                <span>Play sound on startup</span>
                <Toggle on={true} onChange={() => {}} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs opacity-60">
                <span>Play sound effects</span>
                <Toggle on={true} onChange={() => {}} />
              </div>
            </div>
          </div>
        )}
        {activeCategory === 'focus' && (
          <div className="p-8 max-w-3xl">
            <h1 className="text-3xl font-semibold mb-6">Focus</h1>
            <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
              <SettingRow
                title="Do Not Disturb"
                description="Silence notifications, calls, and alerts"
                right={<Toggle on={dnd} onChange={toggleDnd} />}
              />
            </div>
          </div>
        )}
        {activeCategory === 'network' && (
          <div className="p-8 max-w-3xl">
            <h1 className="text-3xl font-semibold mb-6">Network</h1>
            <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
              <SettingRow
                title="Wi-Fi"
                description={wifiOn ? 'Connected to HomeNet' : 'Off'}
                right={<Toggle on={wifiOn} onChange={toggleWifi} />}
              />
              {wifiOn && (
                <div className="mt-3 space-y-2">
                  {['HomeNet', 'Office-5G', 'Neighbor WiFi', 'Coffee Shop'].map((net, i) => (
                    <div key={net} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5">
                      <div>
                        <div className="text-sm font-medium">{net}</div>
                        <div className="text-xs opacity-50">
                          {i === 0 ? 'Connected' : i === 1 ? 'Secured' : 'Secured'}
                        </div>
                      </div>
                      <div className="text-xs opacity-50">
                        {i === 0 ? '✓' : ''}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {activeCategory === 'bluetooth' && (
          <div className="p-8 max-w-3xl">
            <h1 className="text-3xl font-semibold mb-6">Bluetooth</h1>
            <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
              <SettingRow
                title="Bluetooth"
                description={bluetoothOn ? 'On' : 'Off'}
                right={<Toggle on={bluetoothOn} onChange={toggleBluetooth} />}
              />
              {bluetoothOn && (
                <div className="mt-3 space-y-2">
                  {['AirPods Pro', 'Magic Mouse', 'Magic Keyboard'].map((device, i) => (
                    <div key={device} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5">
                      <div>
                        <div className="text-sm font-medium">{device}</div>
                        <div className="text-xs opacity-50">{i === 0 ? 'Connected' : 'Not Connected'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {activeCategory === 'displays' && (
          <div className="p-8 max-w-3xl">
            <h1 className="text-3xl font-semibold mb-6">Displays</h1>
            <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
              <div className="text-sm font-medium mb-4">Brightness</div>
              <Slider
                value={brightness}
                onChange={setBrightness}
                max={100}
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                }
              />
            </div>
          </div>
        )}
        {activeCategory === 'about' && <AboutThisMacContent theme={theme} />}
        {activeCategory === 'storage' && <StorageSettings theme={theme} />}
        {activeCategory === 'users' && <UsersSettings theme={theme} />}
        {activeCategory === 'accessibility' && <AccessibilitySettings theme={theme} />}
        {activeCategory === 'software-update' && <SoftwareUpdateSettings theme={theme} />}
        {activeCategory === 'control-center' && <ControlCenterSettings theme={theme} />}
        {activeCategory === 'general' && <GeneralSettings theme={theme} />}
        {!['appearance', 'wallpaper', 'sound', 'focus', 'network', 'bluetooth', 'displays', 'about', 'storage', 'users', 'accessibility', 'software-update', 'control-center', 'general'].includes(activeCategory) && (
          <div className="p-8 max-w-3xl">
            <h1 className="text-3xl font-semibold mb-6">
              {categories.find((c) => c.id === activeCategory)?.name}
            </h1>
            <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
              <p className="text-sm opacity-70">Settings for this category will appear here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const WallpaperSettings: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => {
  const wallpaper = useDesktopStore((s) => s.wallpaper);
  const setWallpaper = useDesktopStore((s) => s.setWallpaper);
  const spaces = useDesktopStore((s) => s.spaces);
  const activeSpaceId = useSystemStore((s) => s.activeSpaceId);
  const setSpaceWallpaper = useDesktopStore((s) => s.setSpaceWallpaper);

  const activeSpace = spaces.find((s) => s.id === activeSpaceId);
  const currentWallpaper = activeSpace?.wallpaper ?? wallpaper;

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-3xl font-semibold mb-6">Wallpaper</h1>
      <div className="grid grid-cols-3 gap-3">
        {WALLPAPERS.map((wp) => (
          <button
            key={wp.id}
            onClick={() => {
              setWallpaper(wp.id);
              if (activeSpace) setSpaceWallpaper(activeSpace.id, wp.id);
            }}
            className={cn(
              'aspect-video rounded-lg overflow-hidden ring-2 transition-all',
              currentWallpaper === wp.id ? 'ring-blue-500 scale-105' : 'ring-transparent hover:ring-white/30'
            )}
          >
            <Wallpaper id={wp.id} />
          </button>
        ))}
      </div>
    </div>
  );
};

const SettingRow: React.FC<{
  title: string;
  description?: string;
  right?: React.ReactNode;
}> = ({ title, description, right }) => (
  <div className="flex items-center justify-between gap-4 py-2.5 border-b border-white/5 last:border-0">
    <div className="flex-1 min-w-0">
      <div className="text-sm font-medium">{title}</div>
      {description && <div className="text-xs opacity-60 mt-0.5">{description}</div>}
    </div>
    {right}
  </div>
);

const Toggle: React.FC<{ on: boolean; onChange: () => void }> = ({ on, onChange }) => (
  <button
    onClick={onChange}
    className={cn(
      'w-10 h-6 rounded-full transition-colors relative flex-shrink-0',
      on ? 'bg-green-500' : 'bg-white/20'
    )}
  >
    <div
      className={cn(
        'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform',
        on ? 'translate-x-[18px]' : 'translate-x-0.5'
      )}
    />
  </button>
);

const Slider: React.FC<{
  value: number;
  onChange: (v: number) => void;
  max: number;
  icon: React.ReactNode;
}> = ({ value, onChange, max, icon }) => (
  <div className="flex items-center gap-3">
    <div className="opacity-70">{icon}</div>
    <div className="flex-1 h-1 bg-white/20 rounded-full relative">
      <div className="h-full bg-white rounded-full" style={{ width: `${(value / max) * 100}%` }} />
      <input
        type="range"
        min="0"
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
    </div>
    <div className="w-8 text-xs text-right opacity-70">{value}</div>
  </div>
);

const AboutThisMacContent: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => (
  <div className="p-8 max-w-3xl">
    <h1 className="text-3xl font-semibold mb-6">About</h1>
    <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-700 to-black flex items-center justify-center">
          <svg width="36" height="36" viewBox="0 0 170 170" fill="white">
            <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.197-2.12-9.973-3.17-14.34-3.17-4.58 0-9.492 1.05-14.746 3.17-5.262 2.13-9.501 3.24-12.742 3.35-4.929 0.21-9.842-1.96-14.746-6.52-3.13-2.73-7.045-7.41-11.735-14.04-5.032-7.08-9.169-15.29-12.41-24.65-3.471-10.11-5.211-19.9-5.211-29.378 0-10.857 2.346-20.221 7.045-28.068 3.693-6.303 8.606-11.275 14.755-14.925s12.793-5.51 19.948-5.629c3.915 0 9.049 1.211 15.429 3.591 6.362 2.388 10.447 3.599 12.238 3.599 1.339 0 5.877-1.416 13.57-4.239 7.275-2.618 13.415-3.702 18.445-3.275 13.63 1.1 23.87 6.473 30.68 16.153-12.19 7.386-18.22 17.731-18.1 31.002 0.11 10.337 3.86 18.939 11.23 25.769 3.34 3.17 7.07 5.62 11.22 7.36-0.9 2.61-1.85 5.11-2.86 7.51z" />
          </svg>
        </div>
        <div>
          <div className="text-xl font-semibold">MacBook Pro</div>
          <div className="text-sm opacity-60">macOS Sequoia 15.0</div>
        </div>
      </div>
      <SettingRow title="Chip" description="Apple M-Web" />
      <SettingRow title="Memory" description="16 GB" />
      <SettingRow title="Startup Disk" description="macOS" />
      <SettingRow title="Serial Number" description="WEBVM0001MACOS" />
      <SettingRow title="Hostname" description="MacBook-Pro.local" />
    </div>
  </div>
);

const StorageSettings: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => (
  <div className="p-8 max-w-3xl">
    <h1 className="text-3xl font-semibold mb-6">Storage</h1>
    <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden flex">
          <div className="bg-blue-500" style={{ width: '40%' }} />
          <div className="bg-purple-500" style={{ width: '15%' }} />
          <div className="bg-pink-500" style={{ width: '10%' }} />
          <div className="bg-orange-500" style={{ width: '8%' }} />
          <div className="bg-white/20" style={{ width: '27%' }} />
        </div>
        <div className="text-sm font-medium">128 GB of 512 GB used</div>
      </div>
      <div className="space-y-2 text-sm">
        {[
          { color: 'bg-blue-500', label: 'Apps', size: '51 GB' },
          { color: 'bg-purple-500', label: 'Photos', size: '19 GB' },
          { color: 'bg-pink-500', label: 'System', size: '13 GB' },
          { color: 'bg-orange-500', label: 'Documents', size: '10 GB' },
        ].map((c) => (
          <div key={c.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={cn('w-2.5 h-2.5 rounded-full', c.color)} />
              <span>{c.label}</span>
            </div>
            <span className="opacity-60">{c.size}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const UsersSettings: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => (
  <div className="p-8 max-w-3xl">
    <h1 className="text-3xl font-semibold mb-6">Users & Groups</h1>
    <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
      <div className="space-y-3">
        {[
          { name: 'User', type: 'Admin', avatar: '🧑‍💻' },
          { name: 'Guest', type: 'Guest', avatar: '👤' },
        ].map((u) => (
          <div key={u.name} className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-2xl">
              {u.avatar}
            </div>
            <div className="flex-1">
              <div className="font-medium">{u.name}</div>
              <div className="text-xs opacity-60">{u.type}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AccessibilitySettings: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => (
  <div className="p-8 max-w-3xl">
    <h1 className="text-3xl font-semibold mb-6">Accessibility</h1>
    <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
      <SettingRow title="VoiceOver" description="Hear descriptions of what's on screen" right={<Toggle on={false} onChange={() => {}} />} />
      <SettingRow title="Zoom" description="Magnify the screen" right={<Toggle on={false} onChange={() => {}} />} />
      <SettingRow title="Increase Contrast" description="Boost contrast and reduce transparency" right={<Toggle on={false} onChange={() => {}} />} />
      <SettingRow title="Reduce Motion" description="Reduce movement of interface elements" right={<Toggle on={false} onChange={() => {}} />} />
      <SettingRow title="Closed Captions" description="Show captions for video content" right={<Toggle on={false} onChange={() => {}} />} />
    </div>
  </div>
);

const SoftwareUpdateSettings: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => (
  <div className="p-8 max-w-3xl">
    <h1 className="text-3xl font-semibold mb-6">Software Update</h1>
    <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="font-medium">Your Mac is up to date</div>
          <div className="text-xs opacity-60 mt-1">macOS Sequoia 15.0 • Last checked: Today</div>
        </div>
        <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
          ✓
        </div>
      </div>
      <button className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm transition-colors">
        Check for Updates
      </button>
    </div>
  </div>
);

const ControlCenterSettings: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => (
  <div className="p-8 max-w-3xl">
    <h1 className="text-3xl font-semibold mb-6">Control Center</h1>
    <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
      <div className="text-sm font-medium mb-3">Menu Bar Only</div>
      <SettingRow title="Wi-Fi" right={<Toggle on={true} onChange={() => {}} />} />
      <SettingRow title="Bluetooth" right={<Toggle on={true} onChange={() => {}} />} />
      <SettingRow title="AirDrop" right={<Toggle on={true} onChange={() => {}} />} />
      <SettingRow title="Focus" right={<Toggle on={true} onChange={() => {}} />} />
      <SettingRow title="Stage Manager" right={<Toggle on={false} onChange={() => {}} />} />
      <SettingRow title="Screen Mirroring" right={<Toggle on={false} onChange={() => {}} />} />
    </div>
  </div>
);

const GeneralSettings: React.FC<{ theme: 'light' | 'dark' }> = ({ theme }) => (
  <div className="p-8 max-w-3xl">
    <h1 className="text-3xl font-semibold mb-6">General</h1>
    <div className={cn('rounded-xl p-6', theme === 'dark' ? 'bg-[#2A2A2C]' : 'bg-white')}>
      <SettingRow title="About" right={<span className="text-xs opacity-50">▸</span>} />
      <SettingRow title="Software Update" right={<span className="text-xs opacity-50">▸</span>} />
      <SettingRow title="AppleCare" description="Coverage: Active" right={<span className="text-xs opacity-50">▸</span>} />
      <SettingRow title="Time Machine" right={<span className="text-xs opacity-50">Off ▸</span>} />
      <SettingRow title="Sharing" right={<span className="text-xs opacity-50">▸</span>} />
      <SettingRow title="Language & Region" right={<span className="text-xs opacity-50">English ▸</span>} />
      <SettingRow title="Date & Time" right={<span className="text-xs opacity-50">▸</span>} />
    </div>
  </div>
);

export { SystemSettings };
