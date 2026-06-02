import { useState, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface Process {
  pid: number;
  name: string;
  cpu: number;
  memory: number;
  energy: number;
  disk: number;
  user: string;
}

const PROCESS_NAMES = [
  'WindowServer', 'kernel_task', 'mds_stores', 'coreaudiod', 'loginwindow',
  'Dock', 'Finder', 'Safari', 'Mail', 'Messages', 'Notes', 'Terminal',
  'Spotify', 'Slack', 'Chrome', 'VS Code', 'Docker', 'Node', 'Slack Helper',
  'Activity Monitor', 'SystemUIServer', 'cfprefsd', 'diskarbitrationd',
];

const ActivityMonitor: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [tab, setTab] = useState<'cpu' | 'memory' | 'energy' | 'disk' | 'network'>('cpu');
  const [processes, setProcesses] = useState<Process[]>([]);
  const [sortBy, setSortBy] = useState<keyof Process>('cpu');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const initial: Process[] = PROCESS_NAMES.map((name, i) => ({
      pid: 100 + i * 7,
      name,
      cpu: Math.random() * 25,
      memory: Math.random() * 800 + 50,
      energy: Math.random() * 10,
      disk: Math.random() * 5,
      user: 'user',
    }));
    setProcesses(initial);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setProcesses((ps) =>
        ps.map((p) => ({
          ...p,
          cpu: Math.max(0, Math.min(100, p.cpu + (Math.random() - 0.5) * 8)),
          memory: Math.max(20, Math.min(2000, p.memory + (Math.random() - 0.5) * 40)),
        }))
      );
    }, 1500);
    return () => clearInterval(t);
  }, []);

  const totalCpu = Math.min(100, processes.reduce((s, p) => s + p.cpu, 0) / 4);
  const totalMem = processes.reduce((s, p) => s + p.memory, 0) / 1024;
  const totalMemGB = totalMem.toFixed(1);

  const sorted = [...processes]
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const av = a[sortBy] as number;
      const bv = b[sortBy] as number;
      return sortDir === 'desc' ? bv - av : av - bv;
    });

  const handleSort = (key: keyof Process) => {
    if (sortBy === key) {
      setSortDir(sortDir === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(key);
      setSortDir('desc');
    }
  };

  const killProcess = (pid: number) => {
    setProcesses((ps) => ps.filter((p) => p.pid !== pid));
  };

  return (
    <div className={cn('w-full h-full flex flex-col', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('h-9 flex items-center px-3 gap-1 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        {(['cpu', 'memory', 'energy', 'disk', 'network'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-3 py-1 text-xs rounded transition-colors uppercase',
              tab === t ? 'bg-blue-500 text-white' : theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
            )}
          >{t}</button>
        ))}
      </div>

      {tab === 'cpu' && (
        <div className={cn('px-6 py-4 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <div className="flex items-end gap-1 h-20">
            {Array.from({ length: 60 }).map((_, i) => {
              const h = Math.max(5, totalCpu + Math.sin(i / 4) * 20 + Math.random() * 15);
              return (
                <div
                  key={i}
                  className="flex-1 bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t"
                  style={{ height: `${h}%` }}
                />
              );
            })}
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <div className="text-3xl font-light">{totalCpu.toFixed(1)}%</div>
            <div className="text-xs opacity-60">User: {totalCpu.toFixed(1)}%</div>
            <div className="text-xs opacity-60">System: {(Math.random() * 5).toFixed(1)}%</div>
            <div className="flex-1" />
            <div className="text-xs opacity-60">4 cores</div>
          </div>
        </div>
      )}

      {tab === 'memory' && (
        <div className={cn('px-6 py-4 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <div className="flex items-end gap-2 h-20">
            <div className="flex-1 flex flex-col gap-1">
              <div className="text-xs opacity-60">Physical Memory</div>
              <div className="text-2xl font-light">{totalMemGB} GB</div>
              <div className="text-xs opacity-60">16 GB total</div>
            </div>
            <div className="flex-1">
              <div className="w-full h-4 bg-gray-300 dark:bg-gray-700 rounded-full overflow-hidden flex">
                <div className="bg-orange-500 h-full" style={{ width: '35%' }} />
                <div className="bg-yellow-500 h-full" style={{ width: '25%' }} />
                <div className="bg-green-500 h-full" style={{ width: '20%' }} />
                <div className="bg-blue-500 h-full" style={{ width: '15%' }} />
              </div>
              <div className="grid grid-cols-4 gap-1 mt-1 text-[10px]">
                <div className="text-orange-500">App</div>
                <div className="text-yellow-500">Wired</div>
                <div className="text-green-500">Compressed</div>
                <div className="text-blue-500">Swap</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {(tab === 'energy' || tab === 'disk' || tab === 'network') && (
        <div className={cn('px-6 py-4 border-b text-sm', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <div className="text-3xl font-light mb-1">{(Math.random() * 10).toFixed(1)}</div>
          <div className="text-xs opacity-60">
            {tab === 'energy' && 'Watts consumed by apps'}
            {tab === 'disk' && 'MB/s of disk activity'}
            {tab === 'network' && 'MB of data received per second'}
          </div>
        </div>
      )}

      <div className={cn('h-9 flex items-center px-3 gap-2 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        <div className={cn('flex-1 flex items-center gap-1.5 px-2 h-7 rounded-md max-w-xs', theme === 'dark' ? 'bg-white/10' : 'bg-black/5')}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="opacity-60">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter processes"
            className="flex-1 bg-transparent outline-none text-xs"
          />
        </div>
        <div className="flex-1" />
        <div className="text-xs opacity-60">{processes.length} processes</div>
      </div>

      <div className={cn('flex items-center px-3 h-7 border-b text-[10px] font-semibold uppercase tracking-wider', theme === 'dark' ? 'border-white/5 bg-[#1E1E20] text-white/50' : 'border-black/5 bg-[#FAFAFA] text-gray-500')}>
        <button onClick={() => handleSort('name')} className="w-16 text-left hover:opacity-100">Process</button>
        <button onClick={() => handleSort('pid')} className="w-16 text-left hover:opacity-100">PID</button>
        <button onClick={() => handleSort('user')} className="w-16 text-left hover:opacity-100">User</button>
        <button onClick={() => handleSort(tab === 'memory' ? 'memory' : 'cpu')} className="w-20 text-right hover:opacity-100">{tab === 'memory' ? 'Memory' : '% CPU'}</button>
        <div className="flex-1" />
        <div className="w-12">Action</div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sorted.slice(0, 12).map((p) => (
          <div
            key={p.pid}
            className={cn('flex items-center px-3 h-7 text-xs border-b', theme === 'dark' ? 'border-white/5 hover:bg-white/5' : 'border-black/5 hover:bg-black/5')}
          >
            <div className="w-16 truncate">{p.name}</div>
            <div className="w-16 opacity-60">{p.pid}</div>
            <div className="w-16 opacity-60">{p.user}</div>
            <div className="w-20 text-right">
              {tab === 'memory' ? `${p.memory.toFixed(0)} MB` : `${p.cpu.toFixed(1)}%`}
            </div>
            <div className="flex-1" />
            <button
              onClick={() => killProcess(p.pid)}
              className="px-2 py-0.5 text-[10px] rounded text-red-500 hover:bg-red-500/10"
            >
              Quit
            </button>
          </div>
        ))}
      </div>

      <div className={cn('h-7 border-t px-3 flex items-center text-[10px]', theme === 'dark' ? 'border-white/5 text-white/50' : 'border-black/5 text-gray-500')}>
        Process: {processes.length}, {Object.values(processes.reduce<Record<number, number>>((acc, p) => { acc[p.pid] = 1; return acc; }, {})).length} threads
      </div>
    </div>
  );
};

export { ActivityMonitor };
