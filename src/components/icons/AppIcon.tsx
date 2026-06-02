import { AppId } from '@/types';
import { cn } from '@/utils';

export interface AppIconProps {
  appId: AppId | string;
  size?: number;
  className?: string;
  shadow?: boolean;
}

const Base = ({
  size = 64,
  children,
  bg,
  className,
  shadow = true,
}: {
  size?: number;
  children: React.ReactNode;
  bg: string;
  className?: string;
  shadow?: boolean;
}) => (
  <div
    className={cn('relative flex items-center justify-center', className)}
    style={{
      width: size,
      height: size,
      filter: shadow
        ? 'drop-shadow(0 4px 8px rgba(0,0,0,0.18)) drop-shadow(0 1px 2px rgba(0,0,0,0.12))'
        : undefined,
    }}
  >
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <clipPath id={`clip-${size}-${bg.replace(/[^a-z0-9]/gi, '')}`}>
          <rect x="2" y="2" width="96" height="96" rx="22" ry="22" />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip-${size}-${bg.replace(/[^a-z0-9]/gi, '')})`}>
        <rect x="0" y="0" width="100" height="100" fill={bg} />
        {children}
      </g>
    </svg>
  </div>
);

const Finder = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#finderGrad)">
    <defs>
      <linearGradient id="finderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#5AC8FA" />
        <stop offset="100%" stopColor="#007AFF" />
      </linearGradient>
    </defs>
    <g>
      <path
        d="M50 22 C 34 22 22 34 22 50 C 22 66 34 78 50 78 C 56 78 60 75 60 70 C 60 65 56 62 50 62 C 42 62 38 58 38 50 C 38 42 42 38 50 38 C 56 38 60 35 60 30 C 60 25 56 22 50 22 Z"
        fill="white"
      />
      <ellipse cx="62" cy="34" rx="2" ry="3" fill="white" opacity="0.9" />
      <ellipse cx="68" cy="42" rx="2" ry="3" fill="white" opacity="0.9" />
      <ellipse cx="68" cy="58" rx="2" ry="3" fill="white" opacity="0.9" />
      <ellipse cx="62" cy="66" rx="2" ry="3" fill="white" opacity="0.9" />
    </g>
  </Base>
);

const Safari = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#safariBg)">
    <defs>
      <radialGradient id="safariBg" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#1E3A8A" />
        <stop offset="100%" stopColor="#0F1E47" />
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="36" fill="#F5F5F7" />
    <circle cx="50" cy="50" r="32" fill="#1E3A8A" />
    <circle cx="50" cy="50" r="30" fill="none" stroke="white" strokeWidth="1" />
    {Array.from({ length: 12 }).map((_, i) => {
      const angle = (i * 30 * Math.PI) / 180;
      const x1 = 50 + Math.cos(angle) * 26;
      const y1 = 50 + Math.sin(angle) * 26;
      const x2 = 50 + Math.cos(angle) * 30;
      const y2 = 50 + Math.sin(angle) * 30;
      return (
        <line
          key={i}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="white"
          strokeWidth="1.5"
        />
      );
    })}
    <polygon points="50,30 56,52 50,70 44,52" fill="#FF3B30" />
    <polygon points="50,30 50,70 44,52" fill="white" />
    <polygon points="50,30 56,52 50,70" fill="#FF3B30" />
    <circle cx="50" cy="50" r="2" fill="white" />
  </Base>
);

const Mail = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#mailGrad)">
    <defs>
      <linearGradient id="mailGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#5BB8FF" />
        <stop offset="100%" stopColor="#007AFF" />
      </linearGradient>
    </defs>
    <g>
      <rect x="20" y="32" width="60" height="40" rx="6" fill="white" />
      <path d="M20 38 L50 56 L80 38" stroke="#007AFF" strokeWidth="2" fill="none" />
      <path d="M20 72 L40 52 M80 72 L60 52" stroke="#007AFF" strokeWidth="2" />
    </g>
  </Base>
);

const Messages = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#msgGrad)">
    <defs>
      <linearGradient id="msgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#5DEC5D" />
        <stop offset="100%" stopColor="#1FB81F" />
      </linearGradient>
    </defs>
    <g>
      <path
        d="M22 50 C 22 38 32 28 50 28 C 68 28 78 38 78 50 C 78 62 68 72 50 72 C 46 72 42 71 38 70 L 28 74 L 30 64 C 25 60 22 56 22 50 Z"
        fill="white"
      />
    </g>
  </Base>
);

const Maps = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#mapsGrad)">
    <defs>
      <linearGradient id="mapsGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#A8E063" />
        <stop offset="50%" stopColor="#7BC043" />
        <stop offset="100%" stopColor="#5BA82F" />
      </linearGradient>
    </defs>
    <g>
      <path d="M10 30 L40 22 L60 30 L90 22 L90 70 L60 78 L40 70 L10 78 Z" fill="#A8E063" />
      <path d="M40 22 L40 70" stroke="white" strokeWidth="2" />
      <path d="M60 30 L60 78" stroke="white" strokeWidth="2" />
      <path d="M10 30 L40 22 L60 30 L90 22" stroke="white" strokeWidth="1.5" fill="none" />
      <circle cx="50" cy="50" r="10" fill="#FF3B30" />
      <circle cx="50" cy="50" r="4" fill="white" />
    </g>
  </Base>
);

const Music = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#musicGrad)">
    <defs>
      <linearGradient id="musicGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF6B9D" />
        <stop offset="50%" stopColor="#FF2D55" />
        <stop offset="100%" stopColor="#C5006B" />
      </linearGradient>
    </defs>
    <g>
      <circle cx="50" cy="50" r="32" fill="white" opacity="0.95" />
      <path
        d="M38 60 L38 30 L62 26 L62 56"
        stroke="#FF2D55"
        strokeWidth="2.5"
        fill="none"
      />
      <circle cx="36" cy="60" r="5" fill="#FF2D55" />
      <circle cx="60" cy="56" r="5" fill="#FF2D55" />
    </g>
  </Base>
);

const Photos = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#photosGrad)">
    <defs>
      <radialGradient id="photosGrad" cx="50%" cy="50%" r="70%">
        <stop offset="0%" stopColor="white" />
        <stop offset="100%" stopColor="#E5E5E7" />
      </radialGradient>
    </defs>
    <g>
      <circle cx="30" cy="30" r="14" fill="#FFD60A" />
      <circle cx="50" cy="30" r="14" fill="#FF9500" />
      <circle cx="70" cy="30" r="14" fill="#FF375F" />
      <circle cx="30" cy="50" r="14" fill="#34C759" />
      <circle cx="50" cy="50" r="14" fill="#5AC8FA" />
      <circle cx="70" cy="50" r="14" fill="#007AFF" />
      <circle cx="30" cy="70" r="14" fill="#AF52DE" />
      <circle cx="50" cy="70" r="14" fill="#FF2D55" />
      <circle cx="70" cy="70" r="14" fill="#FF3B30" />
    </g>
  </Base>
);

const Calendar = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="white">
    <g>
      <rect x="0" y="0" width="100" height="100" fill="white" />
      <rect x="0" y="0" width="100" height="22" fill="#FF3B30" />
      <text
        x="50"
        y="17"
        textAnchor="middle"
        fontSize="10"
        fill="white"
        fontWeight="600"
        fontFamily="Helvetica"
      >
        THURSDAY
      </text>
      <text
        x="50"
        y="72"
        textAnchor="middle"
        fontSize="48"
        fill="#1D1D1F"
        fontWeight="300"
        fontFamily="Helvetica"
      >
        15
      </text>
    </g>
  </Base>
);

const Notes = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#notesGrad)">
    <defs>
      <linearGradient id="notesGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFE066" />
        <stop offset="100%" stopColor="#FFC107" />
      </linearGradient>
    </defs>
    <g>
      <rect x="22" y="20" width="56" height="60" rx="2" fill="white" />
      <rect x="22" y="20" width="56" height="60" rx="2" fill="none" stroke="#E5A800" strokeWidth="1" />
      <line x1="30" y1="34" x2="68" y2="34" stroke="#FFD966" strokeWidth="1.5" />
      <line x1="30" y1="42" x2="68" y2="42" stroke="#FFD966" strokeWidth="1.5" />
      <line x1="30" y1="50" x2="60" y2="50" stroke="#FFD966" strokeWidth="1.5" />
      <line x1="30" y1="58" x2="68" y2="58" stroke="#FFD966" strokeWidth="1.5" />
      <line x1="30" y1="66" x2="55" y2="66" stroke="#FFD966" strokeWidth="1.5" />
    </g>
  </Base>
);

const Reminders = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="white">
    <g>
      <rect x="0" y="0" width="100" height="100" fill="white" />
      <g transform="translate(0,0)">
        <circle cx="20" cy="18" r="6" fill="none" stroke="#FF3B30" strokeWidth="2" />
        <text x="32" y="22" fontSize="9" fill="#1D1D1F" fontFamily="Helvetica">
          Design review
        </text>
        <line x1="32" y1="20" x2="76" y2="20" stroke="#1D1D1F" strokeWidth="0.8" />
      </g>
      <g>
        <circle cx="20" cy="36" r="6" fill="#FF3B30" />
        <path d="M17 36 L19 38 L23 34" stroke="white" strokeWidth="1.5" fill="none" />
        <text x="32" y="40" fontSize="9" fill="#1D1D1F" fontFamily="Helvetica">
          Reply to emails
        </text>
      </g>
      <g>
        <circle cx="20" cy="54" r="6" fill="none" stroke="#FF3B30" strokeWidth="2" />
        <text x="32" y="58" fontSize="9" fill="#1D1D1F" fontFamily="Helvetica">
          Buy groceries
        </text>
        <line x1="32" y1="56" x2="68" y2="56" stroke="#1D1D1F" strokeWidth="0.8" />
      </g>
      <g>
        <circle cx="20" cy="72" r="6" fill="#FF3B30" />
        <path d="M17 72 L19 74 L23 70" stroke="white" strokeWidth="1.5" fill="none" />
        <text x="32" y="76" fontSize="9" fill="#1D1D1F" fontFamily="Helvetica">
          Update docs
        </text>
      </g>
    </g>
  </Base>
);

const Contacts = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#contactsGrad)">
    <defs>
      <linearGradient id="contactsGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#A8D8FF" />
        <stop offset="100%" stopColor="#5A9FE0" />
      </linearGradient>
    </defs>
    <g>
      <circle cx="50" cy="38" r="16" fill="white" />
      <path
        d="M28 76 C 28 62 38 56 50 56 C 62 56 72 62 72 76 Z"
        fill="white"
      />
      <rect x="20" y="78" width="60" height="6" fill="#1D1D1F" opacity="0.15" rx="2" />
    </g>
  </Base>
);

const Calculator = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#calcGrad)">
    <defs>
      <linearGradient id="calcGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#3A3A3C" />
        <stop offset="100%" stopColor="#1C1C1E" />
      </linearGradient>
    </defs>
    <g>
      <rect x="20" y="14" width="60" height="16" rx="2" fill="#000" />
      <text x="74" y="26" textAnchor="end" fontSize="10" fill="white" fontFamily="Helvetica">
        1,234
      </text>
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3].map((col) => {
          const x = 22 + col * 14;
          const y = 36 + row * 14;
          const isOp = col === 3;
          return (
            <rect
              key={`${row}-${col}`}
              x={x}
              y={y}
              width="12"
              height="12"
              rx="2"
              fill={isOp ? '#FF9500' : '#5A5A5C'}
            />
          );
        })
      )}
    </g>
  </Base>
);

const Terminal = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#termGrad)">
    <defs>
      <linearGradient id="termGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#3A3A3C" />
        <stop offset="100%" stopColor="#1C1C1E" />
      </linearGradient>
    </defs>
    <g>
      <rect x="14" y="20" width="72" height="6" rx="1" fill="#5A5A5C" />
      <rect x="14" y="20" width="72" height="3" fill="#FF5F57" opacity="0.4" />
      <rect x="14" y="32" width="58" height="3" rx="1" fill="#8E8E93" />
      <rect x="14" y="38" width="48" height="3" rx="1" fill="#8E8E93" />
      <rect x="14" y="44" width="64" height="3" rx="1" fill="#8E8E93" />
      <rect x="14" y="50" width="42" height="3" rx="1" fill="#8E8E93" />
      <rect x="14" y="60" width="2" height="10" fill="white">
        <animate
          attributeName="opacity"
          values="1;0;1"
          dur="1s"
          repeatCount="indefinite"
        />
      </rect>
    </g>
  </Base>
);

const TextEdit = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="white">
    <g>
      <rect x="0" y="0" width="100" height="100" fill="white" />
      <line x1="14" y1="22" x2="22" y2="22" stroke="#FF3B30" strokeWidth="2" />
      <path
        d="M16 16 L72 16 L82 26 L82 84 L16 84 Z"
        fill="white"
        stroke="#E5E5E7"
        strokeWidth="1"
      />
      <line x1="16" y1="36" x2="82" y2="36" stroke="#E5E5E7" />
      <line x1="22" y1="48" x2="76" y2="48" stroke="#E5E5E7" strokeWidth="1" />
      <line x1="22" y1="56" x2="76" y2="56" stroke="#E5E5E7" strokeWidth="1" />
      <line x1="22" y1="64" x2="76" y2="64" stroke="#E5E5E7" strokeWidth="1" />
      <line x1="22" y1="72" x2="64" y2="72" stroke="#E5E5E7" strokeWidth="1" />
    </g>
  </Base>
);

const Preview = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="white">
    <g>
      <rect x="0" y="0" width="100" height="100" fill="white" />
      <path
        d="M50 18 L82 50 L50 82 L18 50 Z"
        fill="#FF9500"
      />
      <path
        d="M50 30 L70 50 L50 70 L30 50 Z"
        fill="white"
      />
    </g>
  </Base>
);

const AppStore = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#appStoreGrad)">
    <defs>
      <linearGradient id="appStoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#5BB8FF" />
        <stop offset="100%" stopColor="#007AFF" />
      </linearGradient>
    </defs>
    <g>
      <path
        d="M30 70 L50 30 L70 70 M38 56 L62 56"
        stroke="white"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="78" r="3" fill="white" />
    </g>
  </Base>
);

const Settings = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#settingsGrad)">
    <defs>
      <radialGradient id="settingsGrad" cx="50%" cy="50%" r="70%">
        <stop offset="0%" stopColor="#8E8E93" />
        <stop offset="100%" stopColor="#48484A" />
      </radialGradient>
    </defs>
    <g>
      <g transform="translate(50,50)">
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 45 * Math.PI) / 180;
          return (
            <rect
              key={i}
              x={-2}
              y={-22}
              width={4}
              height={10}
              rx={1}
              fill="white"
              transform={`rotate(${i * 45})`}
            />
          );
        })}
      </g>
      <circle cx="50" cy="50" r="14" fill="white" />
      <circle cx="50" cy="50" r="8" fill="url(#settingsGrad)" />
    </g>
  </Base>
);

const Activity = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#activityGrad)">
    <defs>
      <linearGradient id="activityGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#3A3A3C" />
        <stop offset="100%" stopColor="#1C1C1E" />
      </linearGradient>
    </defs>
    <g>
      <rect x="20" y="60" width="8" height="20" fill="#34C759" />
      <rect x="32" y="40" width="8" height="40" fill="#34C759" />
      <rect x="44" y="50" width="8" height="30" fill="#FF9500" />
      <rect x="56" y="30" width="8" height="50" fill="#FF3B30" />
      <rect x="68" y="55" width="8" height="25" fill="#34C759" />
    </g>
  </Base>
);

const Chess = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#chessGrad)">
    <defs>
      <linearGradient id="chessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4A4A4F" />
        <stop offset="100%" stopColor="#1C1C1E" />
      </linearGradient>
    </defs>
    <g>
      <path
        d="M30 75 L30 50 C 30 45 35 42 35 38 C 35 32 30 30 30 25 L70 25 C 70 30 65 32 65 38 C 65 42 70 45 70 50 L70 75 Z"
        fill="white"
      />
      <rect x="26" y="75" width="48" height="6" fill="white" />
    </g>
  </Base>
);

const Books = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#booksGrad)">
    <defs>
      <linearGradient id="booksGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF9500" />
        <stop offset="100%" stopColor="#FF6B00" />
      </linearGradient>
    </defs>
    <g>
      <path d="M20 30 L20 78 L48 78 L48 30 Z" fill="white" />
      <path d="M52 30 L52 78 L80 78 L80 30 Z" fill="#FFE5C2" />
      <line x1="26" y1="42" x2="42" y2="42" stroke="#FF9500" strokeWidth="1" />
      <line x1="26" y1="50" x2="42" y2="50" stroke="#FF9500" strokeWidth="1" />
      <line x1="26" y1="58" x2="40" y2="58" stroke="#FF9500" strokeWidth="1" />
      <path d="M48 30 L48 26 L52 30 Z" fill="white" />
    </g>
  </Base>
);

const Podcasts = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#podGrad)">
    <defs>
      <radialGradient id="podGrad" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stopColor="#D88BFF" />
        <stop offset="50%" stopColor="#A562E5" />
        <stop offset="100%" stopColor="#6B2DBE" />
      </radialGradient>
    </defs>
    <g>
      <circle cx="50" cy="50" r="6" fill="white" />
      <path
        d="M35 50 C 35 41 41 35 50 35"
        stroke="white"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M28 50 C 28 36 38 26 50 26"
        stroke="white"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M21 50 C 21 31 33 19 50 19"
        stroke="white"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M65 50 C 65 41 59 35 50 35"
        stroke="white"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M72 50 C 72 36 62 26 50 26"
        stroke="white"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M79 50 C 79 31 67 19 50 19"
        stroke="white"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  </Base>
);

const FaceTime = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#ftGrad)">
    <defs>
      <linearGradient id="ftGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#5DEC5D" />
        <stop offset="100%" stopColor="#1FB81F" />
      </linearGradient>
    </defs>
    <g>
      <rect x="20" y="36" width="40" height="28" rx="4" fill="white" />
      <path d="M60 42 L78 34 L78 66 L60 58 Z" fill="white" />
      <circle cx="32" cy="50" r="3" fill="#1FB81F" />
      <circle cx="40" cy="50" r="3" fill="#1FB81F" />
      <circle cx="48" cy="50" r="3" fill="#1FB81F" />
    </g>
  </Base>
);

const VoiceMemos = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#vmGrad)">
    <defs>
      <linearGradient id="vmGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#3A3A3C" />
        <stop offset="100%" stopColor="#1C1C1E" />
      </linearGradient>
    </defs>
    <g>
      {Array.from({ length: 5 }).map((_, i) => {
        const heights = [12, 20, 28, 18, 24];
        const h = heights[i];
        return (
          <rect
            key={i}
            x={28 + i * 10}
            y={50 - h / 2}
            width="6"
            height={h}
            rx="3"
            fill="white"
            opacity={0.4 + i * 0.12}
          />
        );
      })}
      <circle cx="50" cy="78" r="6" fill="#FF3B30" />
    </g>
  </Base>
);

const Weather = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="url(#weatherGrad)">
    <defs>
      <linearGradient id="weatherGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#5BB8FF" />
        <stop offset="100%" stopColor="#007AFF" />
      </linearGradient>
    </defs>
    <g>
      <circle cx="38" cy="38" r="14" fill="#FFD60A" />
      <ellipse cx="58" cy="56" rx="22" ry="14" fill="white" />
      <text
        x="50"
        y="58"
        textAnchor="middle"
        fontSize="14"
        fontWeight="600"
        fill="#007AFF"
        fontFamily="Helvetica"
      >
        72°
      </text>
    </g>
  </Base>
);

const Trash = ({ size, shadow }: { size: number; shadow?: boolean }) => (
  <Base size={size} shadow={shadow} bg="white">
    <g>
      <rect x="0" y="0" width="100" height="100" fill="white" />
      <path
        d="M28 32 L30 80 L70 80 L72 32 Z"
        fill="white"
        stroke="#1D1D1F"
        strokeWidth="2"
      />
      <line x1="22" y1="32" x2="78" y2="32" stroke="#1D1D1F" strokeWidth="2" />
      <rect x="42" y="26" width="16" height="6" rx="1" fill="white" stroke="#1D1D1F" strokeWidth="2" />
      <line x1="40" y1="42" x2="40" y2="74" stroke="#1D1D1F" strokeWidth="1.5" />
      <line x1="50" y1="42" x2="50" y2="74" stroke="#1D1D1F" strokeWidth="1.5" />
      <line x1="60" y1="42" x2="60" y2="74" stroke="#1D1D1F" strokeWidth="1.5" />
    </g>
  </Base>
);

const Generic = ({ size, shadow, name }: { size: number; shadow?: boolean; name: string }) => (
  <Base size={size} shadow={shadow} bg="url(#genericGrad)">
    <defs>
      <linearGradient id="genericGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#5AC8FA" />
        <stop offset="100%" stopColor="#007AFF" />
      </linearGradient>
    </defs>
    <text
      x="50"
      y="58"
      textAnchor="middle"
      fontSize="36"
      fontWeight="500"
      fill="white"
      fontFamily="Helvetica"
    >
      {name.charAt(0).toUpperCase()}
    </text>
  </Base>
);

export const AppIcon: React.FC<AppIconProps> = ({ appId, size = 64, className, shadow = true }) => {
  const props = { size, shadow };
  const iconMap: Record<string, React.ReactElement> = {
    finder: <Finder {...props} />,
    safari: <Safari {...props} />,
    mail: <Mail {...props} />,
    messages: <Messages {...props} />,
    maps: <Maps {...props} />,
    music: <Music {...props} />,
    photos: <Photos {...props} />,
    calendar: <Calendar {...props} />,
    notes: <Notes {...props} />,
    reminders: <Reminders {...props} />,
    contacts: <Contacts {...props} />,
    calculator: <Calculator {...props} />,
    terminal: <Terminal {...props} />,
    textedit: <TextEdit {...props} />,
    preview: <Preview {...props} />,
    appstore: <AppStore {...props} />,
    'app-store': <AppStore {...props} />,
    settings: <Settings {...props} />,
    'system-settings': <Settings {...props} />,
    activity: <Activity {...props} />,
    'activity-monitor': <Activity {...props} />,
    chess: <Chess {...props} />,
    books: <Books {...props} />,
    podcasts: <Podcasts {...props} />,
    facetime: <FaceTime {...props} />,
    voicememos: <VoiceMemos {...props} />,
    'voice-memos': <VoiceMemos {...props} />,
    weather: <Weather {...props} />,
    trash: <Trash {...props} />,
  };
  const icon = iconMap[appId] ?? <Generic {...props} name={appId} />;
  return <div className={className}>{icon}</div>;
};
