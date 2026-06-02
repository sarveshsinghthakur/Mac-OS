import { useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

const AboutThisMac: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [tab, setTab] = useState<'overview' | 'displays' | 'storage' | 'support' | 'service'>('overview');

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-44 flex-shrink-0 py-3 border-r', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
        {([
          ['overview', 'ℹ️', 'Overview'],
          ['displays', '🖥️', 'Displays'],
          ['storage', '💾', 'Storage'],
          ['support', '🛟', 'Support'],
          ['service', '🛠️', 'Service'],
        ] as const).map(([key, icon, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              'w-full flex items-center gap-2 px-4 py-1.5 text-sm transition-colors',
              tab === key
                ? 'bg-blue-500 text-white'
                : theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'
            )}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {tab === 'overview' && (
          <>
            <div className="flex items-center gap-4 mb-6">
              <div className="text-6xl"></div>
              <div>
                <h1 className="text-2xl font-semibold">MacBook Pro</h1>
                <p className="text-sm opacity-60">Chip: Apple M4 Pro</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              <DetailRow label="Chip" value="Apple M4 Pro" />
              <DetailRow label="Memory" value="16 GB" />
              <DetailRow label="Startup Disk" value="Macintosh HD" />
              <DetailRow label="Serial Number" value="C02XK1ABMD6T" />
              <DetailRow label="macOS" value="Sequoia 15.2" />
              <DetailRow label="Model" value="MacBook Pro (16-inch, 2024)" />
            </div>

            <div className="mt-6 flex gap-2">
              <button className="px-3 py-1.5 text-xs bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors">
                Software Update...
              </button>
              <button className={cn('px-3 py-1.5 text-xs rounded-md transition-colors', theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-black/5 hover:bg-black/10')}>
                More Info...
              </button>
            </div>

            <div className={cn('mt-6 p-4 rounded-lg', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}>
              <div className="text-xs font-semibold uppercase opacity-60 mb-2">System Report</div>
              <p className="text-xs opacity-70">Get system hardware and software information.</p>
            </div>
          </>
        )}

        {tab === 'displays' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Displays</h1>
            <div className={cn('p-6 rounded-xl flex flex-col items-center', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}>
              <div className="w-full max-w-md aspect-video bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-lg shadow-2xl mb-3 flex items-center justify-center text-white text-6xl">
                🖥️
              </div>
              <div className="text-sm font-semibold">Built-in Liquid Retina XDR Display</div>
              <div className="text-xs opacity-60">16.2-inch (3456 × 2234) · 254 ppi</div>
            </div>
          </div>
        )}

        {tab === 'storage' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Storage</h1>
            <div className={cn('p-6 rounded-xl', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}>
              <div className="mb-3">
                <div className="flex justify-between mb-1">
                  <span className="text-sm">Macintosh HD</span>
                  <span className="text-xs opacity-60">512 GB of 1 TB used</span>
                </div>
                <div className="w-full h-6 rounded-full overflow-hidden flex">
                  <div className="bg-blue-500 h-full" style={{ width: '40%' }} title="Apps" />
                  <div className="bg-green-500 h-full" style={{ width: '15%' }} title="Photos" />
                  <div className="bg-yellow-500 h-full" style={{ width: '8%' }} title="Documents" />
                  <div className="bg-purple-500 h-full" style={{ width: '20%' }} title="System" />
                  <div className="bg-gray-300 dark:bg-gray-700 h-full" style={{ width: '17%' }} title="Available" />
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2 text-[10px]">
                <Legend color="bg-blue-500" label="Apps" value="205 GB" />
                <Legend color="bg-green-500" label="Photos" value="77 GB" />
                <Legend color="bg-yellow-500" label="Documents" value="41 GB" />
                <Legend color="bg-purple-500" label="System" value="102 GB" />
                <Legend color="bg-gray-300 dark:bg-gray-700" label="Available" value="575 GB" />
              </div>
            </div>
          </div>
        )}

        {tab === 'support' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Support</h1>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: '📖', title: 'macOS User Guide', desc: 'Learn how to use macOS features.' },
                { icon: '💬', title: 'Apple Support', desc: 'Get help from Apple experts.' },
                { icon: '🔧', title: 'Apple Diagnostics', desc: 'Test your Mac for hardware issues.' },
                { icon: '🔒', title: 'Privacy', desc: 'Review how your data is handled.' },
              ].map((item, i) => (
                <button
                  key={i}
                  className={cn('p-4 rounded-lg text-left transition-colors flex gap-3', theme === 'dark' ? 'bg-white/5 hover:bg-white/10' : 'bg-black/[0.03] hover:bg-black/[0.06]')}
                >
                  <div className="text-2xl">{item.icon}</div>
                  <div>
                    <div className="text-sm font-semibold">{item.title}</div>
                    <div className="text-xs opacity-60">{item.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'service' && (
          <div>
            <h1 className="text-2xl font-semibold mb-4">Service</h1>
            <div className={cn('p-6 rounded-xl', theme === 'dark' ? 'bg-white/5' : 'bg-black/[0.03]')}>
              <div className="text-sm mb-2">Service & Support Coverage: <span className="text-green-500">Active</span></div>
              <div className="text-xs opacity-60 mb-4">Estimated expiration: March 15, 2027</div>
              <div className="text-sm mb-2">AppleCare+ for Mac</div>
              <div className="text-xs opacity-60">Includes 24/7 priority technical support and additional hardware coverage.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  return (
    <div className="flex border-b border-black/5 dark:border-white/5 pb-2">
      <div className="w-32 text-xs opacity-60">{label}</div>
      <div className="flex-1 text-sm font-medium">{value}</div>
    </div>
  );
};

const Legend: React.FC<{ color: string; label: string; value: string }> = ({ color, label, value }) => {
  return (
    <div className="flex items-center gap-1">
      <div className={cn('w-3 h-3 rounded-sm', color)} />
      <div className="flex-1 truncate">{label}</div>
      <div className="opacity-60">{value}</div>
    </div>
  );
};

export { AboutThisMac };
