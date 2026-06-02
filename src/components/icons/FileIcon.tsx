import { FileNode } from '@/services/fileSystem';
import { cn } from '@/utils';

interface FileIconProps {
  node: FileNode;
  size?: number;
  className?: string;
}

const FolderBase: React.FC<{ size: number; color: string; trashed?: boolean; favorite?: boolean }> = ({ size, color, trashed, favorite }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id={`folder-${color.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={trashed ? '#8E8E93' : color} stopOpacity="0.95" />
        <stop offset="100%" stopColor={trashed ? '#48484A' : color} stopOpacity="0.85" />
      </linearGradient>
    </defs>
    <path
      d="M14 28 L14 76 C 14 80 16 82 20 82 L80 82 C 84 82 86 80 86 76 L86 36 C 86 32 84 30 80 30 L48 30 L42 24 L20 24 C 16 24 14 26 14 28 Z"
      fill={`url(#folder-${color.replace('#', '')})`}
    />
    {favorite && (
      <circle cx="78" cy="76" r="6" fill="#FF9500" stroke="white" strokeWidth="1.5" />
    )}
    {trashed && (
      <g>
        <line x1="34" y1="60" x2="66" y2="60" stroke="white" strokeWidth="2" />
        <line x1="44" y1="48" x2="44" y2="60" stroke="white" strokeWidth="2" />
        <line x1="50" y1="48" x2="50" y2="60" stroke="white" strokeWidth="2" />
        <line x1="56" y1="48" x2="56" y2="60" stroke="white" strokeWidth="2" />
      </g>
    )}
  </svg>
);

const FileBase: React.FC<{ size: number; ext: string; color: string; content?: string }> = ({ size, ext, color, content }) => {
  const lines: string[] = content ? content.split('\n').slice(0, 4) : [];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`file-${color.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.95" />
          <stop offset="100%" stopColor={color} stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <path
        d="M22 14 L62 14 L78 30 L78 86 L22 86 Z"
        fill="white"
        stroke={color}
        strokeWidth="2"
      />
      <path d="M62 14 L62 30 L78 30" fill={color} opacity="0.3" />
      <path d="M62 14 L78 30" stroke={color} strokeWidth="2" fill="none" />
      {lines.length > 0 ? (
        <g>
          {lines.map((line, i) => (
            <line
              key={i}
              x1="28"
              y1={42 + i * 8}
              x2={Math.min(72, 28 + Math.min(line.length, 14) * 3)}
              y2={42 + i * 8}
              stroke={color}
              strokeWidth="1.5"
              opacity="0.6"
            />
          ))}
        </g>
      ) : (
        <text x="50" y="58" textAnchor="middle" fontSize="14" fontWeight="600" fill={color} fontFamily="Helvetica">
          {ext.toUpperCase().slice(0, 4)}
        </text>
      )}
    </svg>
  );
};

const ImageFile: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="img-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFB89A" />
        <stop offset="100%" stopColor="#5A8AD8" />
      </linearGradient>
    </defs>
    <rect x="14" y="14" width="72" height="72" rx="6" fill="url(#img-grad)" />
    <circle cx="36" cy="38" r="6" fill="#FFD966" />
    <path d="M14 70 L34 50 L50 64 L70 44 L86 60 L86 80 L14 80 Z" fill="#3A8A5A" opacity="0.7" />
  </svg>
);

const AudioFile: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="audio-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF6B9D" />
        <stop offset="100%" stopColor="#C5006B" />
      </linearGradient>
    </defs>
    <rect x="14" y="14" width="72" height="72" rx="6" fill="url(#audio-grad)" />
    <circle cx="50" cy="50" r="22" fill="white" />
    <text x="50" y="58" textAnchor="middle" fontSize="24" fontWeight="600" fill="#C5006B">♪</text>
  </svg>
);

const VideoFile: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="video-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#5A4ACE" />
        <stop offset="100%" stopColor="#2A1A6A" />
      </linearGradient>
    </defs>
    <rect x="14" y="14" width="72" height="72" rx="6" fill="url(#video-grad)" />
    <polygon points="40,35 40,65 65,50" fill="white" />
  </svg>
);

const PDFFile: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="pdf-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FF5F5F" />
        <stop offset="100%" stopColor="#C50000" />
      </linearGradient>
    </defs>
    <path d="M22 14 L62 14 L78 30 L78 86 L22 86 Z" fill="white" stroke="#C50000" strokeWidth="2" />
    <path d="M62 14 L62 30 L78 30" fill="#FFCCCC" />
    <text x="50" y="62" textAnchor="middle" fontSize="18" fontWeight="700" fill="#C50000" fontFamily="Helvetica">PDF</text>
  </svg>
);

const AppFile: React.FC<{ size: number; name: string }> = ({ size, name }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="app-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#5BB8FF" />
        <stop offset="100%" stopColor="#007AFF" />
      </linearGradient>
    </defs>
    <rect x="14" y="14" width="72" height="72" rx="16" fill="url(#app-grad)" />
    <text x="50" y="62" textAnchor="middle" fontSize="32" fontWeight="600" fill="white" fontFamily="Helvetica">
      {name.charAt(0).toUpperCase()}
    </text>
  </svg>
);

export const FileIcon: React.FC<FileIconProps> = ({ node, size = 64, className }) => {
  const ext = node.name.split('.').pop()?.toLowerCase() ?? '';
  const mime = node.mimeType ?? '';

  if (node.type === 'folder') {
    const color = node.favorite ? '#FF9500' : '#5AC8FA';
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <FolderBase size={size} color={color} trashed={node.trashed} favorite={node.favorite} />
      </div>
    );
  }

  if (node.type === 'application') {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <AppFile size={size} name={node.name} />
      </div>
    );
  }

  if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'heic', 'webp', 'svg'].includes(ext)) {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <ImageFile size={size} />
      </div>
    );
  }

  if (mime.startsWith('audio/') || ['mp3', 'wav', 'm4a', 'flac'].includes(ext)) {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <AudioFile size={size} />
      </div>
    );
  }

  if (mime.startsWith('video/') || ['mp4', 'mov', 'm4v', 'webm'].includes(ext)) {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <VideoFile size={size} />
      </div>
    );
  }

  if (ext === 'pdf' || mime === 'application/pdf') {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <PDFFile size={size} />
      </div>
    );
  }

  const colorMap: Record<string, string> = {
    txt: '#8E8E93',
    md: '#007AFF',
    rtf: '#1D1D1F',
    doc: '#1D1D1F',
    docx: '#1D1D1F',
    csv: '#34C759',
    xls: '#34C759',
    xlsx: '#34C759',
    zip: '#8E8E93',
    dmg: '#8E8E93',
    pkg: '#8E8E93',
    js: '#FFCC00',
    ts: '#007AFF',
    jsx: '#FFCC00',
    tsx: '#007AFF',
    json: '#34C759',
    html: '#FF6B35',
    css: '#5A8AD8',
    py: '#007AFF',
  };
  const color = colorMap[ext] ?? '#8E8E93';

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <FileBase size={size} ext={ext} color={color} content={node.content} />
    </div>
  );
};
