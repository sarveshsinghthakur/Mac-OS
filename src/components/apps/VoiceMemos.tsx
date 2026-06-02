import { useState, useRef, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Recording {
  id: string;
  title: string;
  date: string;
  duration: number;
  color: string;
  emoji: string;
}

const STORAGE_KEY = 'macos-voice-memos-v1';

const VoiceMemos: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [recordings, setRecordings] = useState<Recording[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
    return [
      { id: 'r1', title: 'New Recording', date: 'Today 9:42 AM', duration: 245, color: 'from-red-400 to-pink-500', emoji: '🎤' },
      { id: 'r2', title: 'Meeting Notes', date: 'Yesterday 3:15 PM', duration: 1230, color: 'from-blue-400 to-indigo-500', emoji: '💼' },
      { id: 'r3', title: 'Voice Idea', date: 'Yesterday 8:00 AM', duration: 67, color: 'from-yellow-400 to-orange-500', emoji: '💡' },
      { id: 'r4', title: 'Lecture', date: '2 days ago', duration: 3420, color: 'from-purple-400 to-pink-500', emoji: '🎓' },
      { id: 'r5', title: 'Singing Practice', date: '1 week ago', duration: 540, color: 'from-green-400 to-teal-500', emoji: '🎵' },
    ];
  });
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [activeRecording, setActiveRecording] = useState<string | null>(null);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);
  const playbackRef = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recordings));
  }, [recordings]);

  useEffect(() => {
    if (recording) {
      timerRef.current = window.setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [recording]);

  useEffect(() => {
    if (isPlaying && activeRecording) {
      const rec = recordings.find((r) => r.id === activeRecording);
      if (!rec) return;
      playbackRef.current = window.setInterval(() => {
        setPlaybackTime((t) => {
          if (t >= rec.duration) {
            setIsPlaying(false);
            return 0;
          }
          return t + 1;
        });
      }, 1000);
    } else {
      if (playbackRef.current) clearInterval(playbackRef.current);
    }
    return () => {
      if (playbackRef.current) clearInterval(playbackRef.current);
    };
  }, [isPlaying, activeRecording, recordings]);

  const startRecording = () => {
    setRecording(true);
    setRecordingTime(0);
  };

  const stopRecording = () => {
    if (recordingTime > 0) {
      const newRec: Recording = {
        id: `r-${Date.now()}`,
        title: `Recording ${new Date().toLocaleString()}`,
        date: 'Just now',
        duration: recordingTime,
        color: 'from-red-400 to-pink-500',
        emoji: '🎤',
      };
      setRecordings((rs) => [newRec, ...rs]);
    }
    setRecording(false);
    setRecordingTime(0);
  };

  const playRecording = (id: string) => {
    setActiveRecording(id);
    setPlaybackTime(0);
    setIsPlaying(true);
  };

  const deleteRecording = (id: string) => {
    setRecordings((rs) => rs.filter((r) => r.id !== id));
    if (activeRecording === id) {
      setActiveRecording(null);
      setIsPlaying(false);
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const activeRec = recordings.find((r) => r.id === activeRecording);

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('h-9 flex items-center px-3 gap-2 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className="text-sm font-semibold">All Recordings</div>
        <div className="flex-1" />
        <button className={cn('w-7 h-7 rounded flex items-center justify-center', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>⋯</button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {recordings.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full opacity-50">
            <div className="text-6xl mb-2">🎤</div>
            <div className="text-sm">No recordings yet</div>
            <div className="text-xs">Click the record button to start</div>
          </div>
        ) : (
          <div className="space-y-1">
            {recordings.map((rec) => (
              <div
                key={rec.id}
                onClick={() => playRecording(rec.id)}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors',
                  activeRecording === rec.id
                    ? theme === 'dark' ? 'bg-purple-500/20' : 'bg-purple-50'
                    : theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5'
                )}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (activeRecording === rec.id && isPlaying) {
                      setIsPlaying(false);
                    } else {
                      playRecording(rec.id);
                    }
                  }}
                  className={cn('w-10 h-10 rounded-full bg-gradient-to-br flex items-center justify-center text-white flex-shrink-0', rec.color)}
                >
                  {activeRecording === rec.id && isPlaying ? '⏸' : '▶'}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{rec.title}</div>
                  <div className="text-xs opacity-60 truncate">{rec.date} · {formatTime(rec.duration)}</div>
                  {activeRecording === rec.id && (
                    <div className="mt-1.5">
                      <div className="w-full h-1 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-purple-500"
                          style={{ width: `${(playbackTime / rec.duration) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteRecording(rec.id); }}
                  className="w-7 h-7 rounded text-red-500 hover:bg-red-500/10 flex items-center justify-center"
                >🗑</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {recording && (
        <div className={cn('px-6 py-3 border-t', theme === 'dark' ? 'border-white/5 bg-red-500/10' : 'border-black/5 bg-red-50')}>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <div className="text-sm font-mono font-semibold text-red-500">{formatTime(recordingTime)}</div>
            <div className="flex-1 h-8 flex items-center gap-0.5">
              {Array.from({ length: 30 }).map((_, i) => {
                const h = 10 + Math.random() * 90;
                return (
                  <div
                    key={i}
                    className="w-1 bg-red-500 rounded-full"
                    style={{ height: `${h}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className={cn('h-24 border-t flex items-center justify-center', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <button
          onClick={recording ? stopRecording : startRecording}
          className={cn(
            'w-16 h-16 rounded-full flex items-center justify-center transition-all',
            recording
              ? 'bg-red-500 hover:bg-red-600 scale-110'
              : theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-black/5 hover:bg-black/10'
          )}
        >
          <div className={cn('rounded-full transition-all', recording ? 'w-6 h-6 rounded-sm bg-white' : 'w-12 h-12 bg-red-500')} />
        </button>
      </div>
    </div>
  );
};

export { VoiceMemos };
