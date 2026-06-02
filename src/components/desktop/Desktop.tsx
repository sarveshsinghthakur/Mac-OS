import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useSystemStore } from '@/store/systemStore';
import { useDesktopStore } from '@/store/desktopStore';
import { useContextMenuStore, buildDesktopContextMenu } from '@/store/uiStores';
import { useWindowStore } from '@/store/windowStore';
import { useDockStore } from '@/store/uiStores';
import { Wallpaper } from '@/components/wallpaper/Wallpaper';
import { AppIcon } from '@/components/icons/AppIcon';
import { DEFAULT_APPS } from '@/constants/apps';
import { cn } from '@/utils';

export const Desktop: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const activeSpaceId = useSystemStore((s) => s.activeSpaceId);
  const setActiveSpace = useSystemStore((s) => s.setActiveSpace);
  const spaces = useDesktopStore((s) => s.spaces);
  const wallpaper = useDesktopStore((s) => s.wallpaper);
  const openContextMenu = useContextMenuStore((s) => s.open);
  const openWindow = useWindowStore((s) => s.openWindow);
  const addRecent = useDockStore((s) => s.addRecent);

  const activeSpace = spaces.find((s) => s.id === activeSpaceId) ?? spaces[0];
  const currentWallpaper = activeSpace?.wallpaper ?? wallpaper;

  const desktopApps = DEFAULT_APPS.filter((a) => a.id !== 'trash').slice(0, 6);

  return (
    <div
      className="absolute inset-0 pt-6"
      onContextMenu={(e) => {
        e.preventDefault();
        if (e.target === e.currentTarget) {
          openContextMenu({
            type: 'desktop',
            x: e.clientX,
            y: e.clientY,
            items: buildDesktopContextMenu(),
          });
        }
      }}
    >
      <div className="absolute top-8 right-4 flex flex-col items-end gap-4">
        {activeSpaceId !== 'space-1' && null}
      </div>

      <div className="absolute top-8 right-4 flex flex-col gap-3">
        {desktopApps.map((app) => (
          <button
            key={app.id}
            onClick={() => {
              addRecent(app.id);
              openWindow(app.id);
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openContextMenu({
                type: 'app',
                x: e.clientX,
                y: e.clientY,
                items: [
                  { label: `Open ${app.name}`, action: () => openWindow(app.id) },
                  { separator: true, label: '' },
                  { label: 'Get Info' },
                  { separator: true, label: '' },
                  { label: 'Move to Trash' },
                ],
              });
            }}
            className="flex flex-col items-center gap-1 w-20 p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <AppIcon appId={app.id} size={56} />
            <span className={cn(
              'text-xs text-center truncate w-full px-1 py-0.5 rounded',
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            )}>
              {app.name}
            </span>
          </button>
        ))}
      </div>

      <div className="absolute bottom-20 right-4">
        <button
          onClick={() => openWindow('trash')}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openContextMenu({
              type: 'app',
              x: e.clientX,
              y: e.clientY,
              items: [
                { label: 'Open', action: () => openWindow('trash') },
                { separator: true, label: '' },
                { label: 'Empty Trash', action: () => console.log('empty trash'), destructive: true },
              ],
            });
          }}
          className="flex flex-col items-center gap-1 w-20 p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          <AppIcon appId="trash" size={56} />
          <span className={cn(
            'text-xs text-center',
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          )}>
            Trash
          </span>
        </button>
      </div>
    </div>
  );
};
