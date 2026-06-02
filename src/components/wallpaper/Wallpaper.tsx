import { useMemo } from 'react';

export type WallpaperId =
  | 'sequoia-dark'
  | 'sequoia-light'
  | 'sonoma-dark'
  | 'sonoma-light'
  | 'ventura-dark'
  | 'ventura-light'
  | 'monterey-dark'
  | 'monterey-light'
  | 'bigsur-dark'
  | 'bigsur-light'
  | 'dynamic-dark'
  | 'dynamic-light'
  | 'sunset'
  | 'ocean'
  | 'forest'
  | 'mountains'
  | 'aurora'
  | 'gradient-purple'
  | 'gradient-blue'
  | 'gradient-orange'
  | 'gradient-pink'
  | 'solid-black'
  | 'solid-gray';

interface WallpaperProps {
  id: WallpaperId;
  className?: string;
}

export const Wallpaper: React.FC<WallpaperProps> = ({ id, className }) => {
  const style = useMemo(() => getWallpaperStyle(id), [id]);
  return (
    <div
      className={`absolute inset-0 overflow-hidden ${className ?? ''}`}
      style={style}
    />
  );
};

const getWallpaperStyle = (id: WallpaperId): React.CSSProperties => {
  switch (id) {
    case 'sequoia-dark':
      return {
        background:
          'radial-gradient(ellipse at 30% 20%, #4A2A5A 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, #1A3A5A 0%, transparent 60%), linear-gradient(180deg, #0A0A1A 0%, #1A1A2A 100%)',
      };
    case 'sequoia-light':
      return {
        background:
          'radial-gradient(ellipse at 30% 20%, #FFD4A3 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, #A3C8FF 0%, transparent 60%), linear-gradient(180deg, #F5E8D8 0%, #D8E5F5 100%)',
      };
    case 'sonoma-dark':
      return {
        background:
          'radial-gradient(ellipse at 20% 30%, #5A2A6A 0%, transparent 55%), radial-gradient(ellipse at 80% 70%, #2A4A7A 0%, transparent 55%), linear-gradient(180deg, #1A1A2A 0%, #0A0A1A 100%)',
      };
    case 'sonoma-light':
      return {
        background:
          'radial-gradient(ellipse at 20% 30%, #FFB89A 0%, transparent 55%), radial-gradient(ellipse at 80% 70%, #98C5FF 0%, transparent 55%), linear-gradient(180deg, #FFE8D8 0%, #D8E8FF 100%)',
      };
    case 'ventura-dark':
      return {
        background:
          'radial-gradient(circle at 50% 50%, #3A4A6A 0%, #1A2A4A 50%, #0A1A2A 100%)',
      };
    case 'ventura-light':
      return {
        background:
          'radial-gradient(circle at 50% 50%, #A8C5E8 0%, #88A8D8 50%, #6A88B8 100%)',
      };
    case 'monterey-dark':
      return {
        background:
          'linear-gradient(135deg, #1A2A5A 0%, #3A1A5A 50%, #5A1A3A 100%)',
      };
    case 'monterey-light':
      return {
        background:
          'linear-gradient(135deg, #88B5E8 0%, #B588D8 50%, #E888B5 100%)',
      };
    case 'bigsur-dark':
      return {
        background:
          'radial-gradient(ellipse at 50% 80%, #FF6B35 0%, #C13A1A 30%, #4A1A2A 60%, #1A0A1A 100%)',
      };
    case 'bigsur-light':
      return {
        background:
          'radial-gradient(ellipse at 50% 80%, #FFD4A3 0%, #FFA88A 30%, #D88A6A 60%, #A86A4A 100%)',
      };
    case 'dynamic-dark':
      return {
        background:
          'radial-gradient(ellipse at 25% 25%, #2A1A4A 0%, transparent 50%), radial-gradient(ellipse at 75% 75%, #1A2A4A 0%, transparent 50%), linear-gradient(135deg, #0A0A1A 0%, #1A1A2A 100%)',
      };
    case 'dynamic-light':
      return {
        background:
          'radial-gradient(ellipse at 25% 25%, #FFD4A3 0%, transparent 50%), radial-gradient(ellipse at 75% 75%, #A3C8FF 0%, transparent 50%), linear-gradient(135deg, #F5E8D8 0%, #D8E5F5 100%)',
      };
    case 'sunset':
      return {
        background:
          'linear-gradient(180deg, #1A0A2A 0%, #5A1A3A 30%, #FF6B35 70%, #FFD4A3 100%)',
      };
    case 'ocean':
      return {
        background:
          'linear-gradient(180deg, #001A4A 0%, #003A7A 40%, #007AFF 80%, #5AC8FA 100%)',
      };
    case 'forest':
      return {
        background:
          'linear-gradient(180deg, #1A2A1A 0%, #2A4A2A 30%, #3A6A3A 60%, #5A8A5A 100%)',
      };
    case 'mountains':
      return {
        background:
          'linear-gradient(180deg, #4A6A8A 0%, #8AA5C5 30%, #C5D5E5 60%, #E5E5E5 100%)',
      };
    case 'aurora':
      return {
        background:
          'linear-gradient(180deg, #0A1A2A 0%, #1A3A4A 40%, #2A8A6A 70%, #5AC85A 100%)',
      };
    case 'gradient-purple':
      return {
        background: 'linear-gradient(135deg, #5A2A8A 0%, #8A2A6A 50%, #C52A8A 100%)',
      };
    case 'gradient-blue':
      return {
        background: 'linear-gradient(135deg, #2A5A8A 0%, #2A8AC5 50%, #5AC8FA 100%)',
      };
    case 'gradient-orange':
      return {
        background: 'linear-gradient(135deg, #8A4A2A 0%, #C57A2A 50%, #FFA85A 100%)',
      };
    case 'gradient-pink':
      return {
        background: 'linear-gradient(135deg, #8A2A5A 0%, #C52A7A 50%, #FF5AC8 100%)',
      };
    case 'solid-black':
      return { background: '#000000' };
    case 'solid-gray':
      return { background: '#48484A' };
    default:
      return {
        background:
          'radial-gradient(ellipse at 30% 20%, #4A2A5A 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, #1A3A5A 0%, transparent 60%), linear-gradient(180deg, #0A0A1A 0%, #1A1A2A 100%)',
      };
  }
};

export const WALLPAPERS: { id: WallpaperId; name: string; category: 'dynamic' | 'gradient' | 'solid' }[] = [
  { id: 'dynamic-dark', name: 'Dynamic Dark', category: 'dynamic' },
  { id: 'dynamic-light', name: 'Dynamic Light', category: 'dynamic' },
  { id: 'sequoia-dark', name: 'Sequoia', category: 'dynamic' },
  { id: 'sequoia-light', name: 'Sequoia Day', category: 'dynamic' },
  { id: 'sonoma-dark', name: 'Sonoma', category: 'dynamic' },
  { id: 'sonoma-light', name: 'Sonoma Day', category: 'dynamic' },
  { id: 'ventura-dark', name: 'Ventura', category: 'dynamic' },
  { id: 'ventura-light', name: 'Ventura Day', category: 'dynamic' },
  { id: 'monterey-dark', name: 'Monterey', category: 'dynamic' },
  { id: 'monterey-light', name: 'Monterey Day', category: 'dynamic' },
  { id: 'bigsur-dark', name: 'Big Sur', category: 'dynamic' },
  { id: 'bigsur-light', name: 'Big Sur Day', category: 'dynamic' },
  { id: 'sunset', name: 'Sunset', category: 'gradient' },
  { id: 'ocean', name: 'Ocean', category: 'gradient' },
  { id: 'forest', name: 'Forest', category: 'gradient' },
  { id: 'mountains', name: 'Mountains', category: 'gradient' },
  { id: 'aurora', name: 'Aurora', category: 'gradient' },
  { id: 'gradient-purple', name: 'Purple', category: 'gradient' },
  { id: 'gradient-blue', name: 'Blue', category: 'gradient' },
  { id: 'gradient-orange', name: 'Orange', category: 'gradient' },
  { id: 'gradient-pink', name: 'Pink', category: 'gradient' },
  { id: 'solid-black', name: 'Solid Black', category: 'solid' },
  { id: 'solid-gray', name: 'Solid Gray', category: 'solid' },
];
