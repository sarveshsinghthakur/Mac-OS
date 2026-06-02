import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemStore } from '@/store/systemStore';
import { useWindowStore } from '@/store/windowStore';
import { useDesktopStore } from '@/store/desktopStore';
import { Wallpaper, WALLPAPERS, WallpaperId } from '@/components/wallpaper/Wallpaper';
import { AppIcon } from '@/components/icons/AppIcon';
import { DEFAULT_APPS } from '@/constants/apps';
import { cn } from '@/utils';

export const MissionControl: React.FC = () => {
  const open = useSystemStore((s) => s.missionControlOpen);
  const setOpen = useSystemStore((s) => s.setMissionControlOpen);
  const setActiveSpace = useSystemStore((s) => s.setActiveSpace);
  const activeSpaceId = useSystemStore((s) => s.activeSpaceId);
  const spaces = useDesktopStore((s) => s.spaces);
  const addSpace = useDesktopStore((s) => s.addSpace);
  const removeSpace = useDesktopStore((s) => s.removeSpace);
  const setSpaceWallpaper = useDesktopStore((s) => s.setSpaceWallpaper);
  const windows = useWindowStore((s) => s.windows);
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const [editingWallpaper, setEditingWallpaper] = useState<string | null>(null);

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="absolute inset-0 z-[8500]"
      style={{
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        background: 'rgba(0, 0, 0, 0.4)',
      }}
      onClick={() => setOpen(false)}
    >
      <div className="absolute top-12 left-0 right-0 bottom-24 px-8 flex flex-col items-center gap-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <h2 className="text-white text-2xl font-light">Mission Control</h2>
          <button
            onClick={addSpace}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-sm rounded-md transition-colors flex items-center gap-1.5"
          >
            <span>+</span> Add Desktop
          </button>
        </div>
        <div className="flex-1 w-full flex items-center justify-center gap-4 overflow-x-auto pb-4">
          {spaces.map((space) => {
            const spaceWindows = Object.values(windows).filter((w) => w.spaceId === space.id);
            return (
              <div
                key={space.id}
                className={cn(
                  'flex-shrink-0 rounded-xl overflow-hidden transition-all border-2',
                  activeSpaceId === space.id ? 'border-white shadow-2xl scale-105' : 'border-white/20 hover:border-white/40'
                )}
                style={{ width: 480, height: 300 }}
              >
                <div
                  className="relative w-full h-full cursor-pointer group"
                  onClick={() => {
                    setActiveSpace(space.id);
                    setOpen(false);
                  }}
                >
                  <Wallpaper id={space.wallpaper as WallpaperId} />
                  {spaceWindows.length > 0 ? (
                    <div className="absolute inset-0 p-4 flex flex-wrap items-center justify-center gap-2">
                      {spaceWindows.map((w) => {
                        const def = DEFAULT_APPS.find((a) => a.id === w.appId);
                        if (!def) return null;
                        return (
                          <button
                            key={w.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveSpace(space.id);
                              focusWindow(w.id);
                              setOpen(false);
                            }}
                            className="w-24 h-20 rounded-lg overflow-hidden flex flex-col items-center justify-center gap-1 transition-transform hover:scale-105"
                            style={{
                              backdropFilter: 'blur(20px)',
                              background: 'rgba(255,255,255,0.2)',
                            }}
                          >
                            <AppIcon appId={def.id} size={32} shadow={false} />
                            <span className="text-white text-[10px] truncate w-full text-center px-1">{def.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-white/40 text-sm">
                      No windows
                    </div>
                  )}
                  <div className="absolute top-2 left-2 px-2 py-1 rounded bg-black/30 text-white text-xs">
                    {space.name}
                  </div>
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingWallpaper(space.id);
                      }}
                      className="w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 text-white text-xs flex items-center justify-center"
                      title="Change wallpaper"
                    >
                      🎨
                    </button>
                    {spaces.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSpace(space.id);
                        }}
                        className="w-7 h-7 rounded-full bg-black/40 hover:bg-red-500/60 text-white text-xs flex items-center justify-center"
                        title="Remove desktop"
                      >
                        ×
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {editingWallpaper && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[8600] flex items-center justify-center bg-black/50"
            onClick={() => setEditingWallpaper(null)}
          >
            <div
              className="w-[600px] max-h-[80vh] overflow-y-auto rounded-2xl p-6 shadow-2xl border border-white/15"
              style={{
                backdropFilter: 'blur(60px) saturate(180%)',
                background: 'rgba(40, 40, 42, 0.85)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-white text-lg font-semibold mb-4">Choose Wallpaper</h3>
              <div className="grid grid-cols-4 gap-3">
                {WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    onClick={() => {
                      setSpaceWallpaper(editingWallpaper, wp.id);
                      setEditingWallpaper(null);
                    }}
                    className="aspect-video rounded-lg overflow-hidden ring-2 ring-white/0 hover:ring-white/40 transition-all"
                  >
                    <Wallpaper id={wp.id} />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
