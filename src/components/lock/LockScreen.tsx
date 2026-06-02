import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSystemStore } from '@/store/systemStore';
import { useDesktopStore } from '@/store/desktopStore';
import { Wallpaper } from '@/components/wallpaper/Wallpaper';
import { cn } from '@/utils';

export const LockScreen: React.FC = () => {
  const locked = useSystemStore((s) => s.locked);
  const setLocked = useSystemStore((s) => s.setLocked);
  const currentUser = useSystemStore((s) => s.currentUser);
  const theme = useSystemStore((s) => s.theme);
  const wallpaper = useDesktopStore((s) => s.wallpaper);
  const [time, setTime] = useState(new Date());
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!locked) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!showPassword) setShowPassword(true);
        else if (password.length > 0 || true) setLocked(false);
      }
      if (e.key === 'Escape') {
        setShowPassword(false);
        setPassword('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked, showPassword, password, setLocked]);

  if (!locked) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="absolute inset-0 z-[9000] cursor-pointer"
        onClick={() => !showPassword && setShowPassword(true)}
      >
        <Wallpaper id={wallpaper as any} />

        <div className="absolute inset-0 flex flex-col">
          <div className="flex-1 flex flex-col items-center justify-center -mt-16">
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={cn(
                'font-thin tracking-tight text-center',
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              )}
            >
              <div className="text-[180px] leading-none font-extralight tabular-nums">
                {time.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: false,
                })}
              </div>
              <div className="text-2xl font-medium mt-2">
                {time.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </motion.div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-end pb-20">
            <AnimatePresence mode="wait">
              {showPassword ? (
                <motion.div
                  key="password"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 20, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center gap-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <UserAvatar user={currentUser} size={64} />
                  <div
                    className={cn(
                      'text-sm font-medium',
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    )}
                  >
                    {currentUser.fullName}
                  </div>
                  <div
                    className={cn(
                      'w-72 h-9 rounded-full flex items-center px-3 gap-2',
                      theme === 'dark'
                        ? 'bg-white/15 border border-white/20'
                        : 'bg-black/10 border border-black/15'
                    )}
                  >
                    <LockIcon className="w-4 h-4 opacity-60" />
                    <input
                      type="password"
                      autoFocus
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setLocked(false);
                          setShowPassword(false);
                          setPassword('');
                        }
                      }}
                      placeholder="Enter Password"
                      className={cn(
                        'flex-1 bg-transparent outline-none text-sm placeholder:opacity-50',
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      )}
                    />
                  </div>
                  <button
                    onClick={() => {
                      setLocked(false);
                      setShowPassword(false);
                      setPassword('');
                    }}
                    className="text-xs opacity-70 hover:opacity-100 transition-opacity"
                  >
                    Cancel
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.6 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  className={cn(
                    'text-sm font-light',
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  )}
                >
                  Click anywhere to unlock
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

const UserAvatar: React.FC<{ user: { fullName: string; avatar: string }; size?: number }> = ({
  user,
  size = 64,
}) => {
  const gradients: Record<string, string> = {
    'gradient-blue': 'linear-gradient(135deg, #5AC8FA 0%, #007AFF 100%)',
    'gradient-purple': 'linear-gradient(135deg, #C5A8FF 0%, #8A4AEA 100%)',
    'gradient-pink': 'linear-gradient(135deg, #FFA8D5 0%, #FF4A8A 100%)',
    'gradient-orange': 'linear-gradient(135deg, #FFC58A 0%, #FF8A4A 100%)',
  };
  const gradient = gradients[user.avatar] ?? gradients['gradient-blue'];
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-medium shadow-lg"
      style={{
        width: size,
        height: size,
        background: gradient,
        fontSize: size * 0.4,
      }}
    >
      {user.fullName.charAt(0).toUpperCase()}
    </div>
  );
};

const LockIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
