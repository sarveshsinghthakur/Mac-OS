import { useState } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  color: string;
  calendar: string;
  allDay?: boolean;
  notes?: string;
  location?: string;
}

const STORAGE_KEY = 'macos-calendar-events';

const initialEvents = (): CalendarEvent[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return [
    { id: 'e1', title: 'Quarterly Review', date: today.toISOString().split('T')[0], time: '10:00', duration: 60, color: 'blue', calendar: 'Work' },
    { id: 'e2', title: 'Design Sync', date: today.toISOString().split('T')[0], time: '14:00', duration: 30, color: 'purple', calendar: 'Work' },
    { id: 'e3', title: 'Coffee with Alex', date: tomorrow.toISOString().split('T')[0], time: '09:30', duration: 60, color: 'green', calendar: 'Personal' },
    { id: 'e4', title: 'Team Standup', date: today.toISOString().split('T')[0], time: '11:00', duration: 15, color: 'red', calendar: 'Work' },
  ];
};

const Calendar: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [view, setView] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents());

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const colorMap: Record<string, string> = {
    blue: '#007AFF',
    red: '#FF3B30',
    green: '#34C759',
    orange: '#FF9500',
    purple: '#AF52DE',
    pink: '#FF2D55',
    yellow: '#FFCC00',
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const days: ({ date: Date; isCurrentMonth: boolean } | null)[] = [];
  for (let i = 0; i < firstDay; i++) {
    const date = new Date(year, month, -firstDay + i + 1);
    days.push({ date, isCurrentMonth: false });
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ date: new Date(year, month, i), isCurrentMonth: true });
  }
  while (days.length < 42) {
    const last = days[days.length - 1]?.date ?? new Date(year, month, daysInMonth);
    const next = new Date(last);
    next.setDate(next.getDate() + 1);
    days.push({ date: next, isCurrentMonth: false });
  }

  const eventsByDate: Record<string, CalendarEvent[]> = {};
  events.forEach((e) => {
    if (!eventsByDate[e.date]) eventsByDate[e.date] = [];
    eventsByDate[e.date].push(e);
  });

  const selectedEvents = eventsByDate[selectedDate] ?? [];

  const navigateMonth = (delta: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentDate(newDate);
  };

  return (
    <div className={cn('w-full h-full flex', theme === 'dark' ? 'bg-[#1E1E20] text-white' : 'bg-white text-gray-900')}>
      <div className={cn('w-56 flex-shrink-0 border-r flex flex-col', theme === 'dark' ? 'border-white/5 bg-[#1E1E20]' : 'border-black/5 bg-[#FAFAFA]')}>
        <div className="p-3">
          <div className="text-2xl font-semibold mb-2">
            {monthNames[month]} {year}
          </div>
          <div className="text-sm opacity-60 mb-3">
            {today.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
          <button
            onClick={() => setSelectedDate(today.toISOString().split('T')[0])}
            className="px-3 py-1 bg-red-500 text-white text-xs rounded-md"
          >Today</button>
        </div>
        <div className="p-3 border-t" style={{ borderColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}>
          <div className="text-xs font-semibold mb-2 opacity-60">CALENDARS</div>
          {['Work', 'Personal', 'Family'].map((c) => (
            <label key={c} className="flex items-center gap-2 px-1 py-1 text-xs">
              <input type="checkbox" defaultChecked className="accent-blue-500" />
              <span>{c}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col min-w-0">
        <div className={cn('h-12 flex items-center px-4 border-b gap-2', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
          <button onClick={() => navigateMonth(-1)} className={cn('w-6 h-6 rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>‹</button>
          <button onClick={() => navigateMonth(1)} className={cn('w-6 h-6 rounded', theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')}>›</button>
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            {(['day', 'week', 'month', 'year'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  'px-3 h-7 text-xs rounded-md transition-colors',
                  view === v ? 'bg-blue-500 text-white' : (theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5')
                )}
              >{v.charAt(0).toUpperCase() + v.slice(1)}</button>
            ))}
          </div>
        </div>
        {view === 'month' && (
          <div className="flex-1 flex flex-col min-h-0">
            <div className={cn('grid grid-cols-7 border-b', theme === 'dark' ? 'border-white/5' : 'border-black/5')}>
              {dayNames.map((d) => (
                <div key={d} className="py-2 text-center text-[10px] font-semibold opacity-60 uppercase">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 flex-1">
              {days.map((day, i) => {
                if (!day) return <div key={i} />;
                const dateStr = day.date.toISOString().split('T')[0];
                const isToday = day.date.toDateString() === today.toDateString();
                const isSelected = dateStr === selectedDate;
                const dayEvents = eventsByDate[dateStr] ?? [];
                return (
                  <button
                    key={i}
                    onClick={() => setSelectedDate(dateStr)}
                    className={cn(
                      'border-r border-b p-1.5 text-left min-h-[80px] flex flex-col gap-0.5 transition-colors',
                      !day.isCurrentMonth && 'opacity-40',
                      isSelected && 'bg-blue-500/10',
                      theme === 'dark' ? 'border-white/5 hover:bg-white/5' : 'border-black/5 hover:bg-black/5'
                    )}
                  >
                    <span className={cn(
                      'text-xs font-semibold w-5 h-5 rounded-full flex items-center justify-center',
                      isToday && 'bg-red-500 text-white'
                    )}>
                      {day.date.getDate()}
                    </span>
                    {dayEvents.slice(0, 3).map((e) => (
                      <div
                        key={e.id}
                        className="text-[10px] px-1 py-0.5 rounded truncate text-white"
                        style={{ backgroundColor: colorMap[e.color] }}
                      >
                        {e.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-[9px] opacity-50">+{dayEvents.length - 3} more</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {view === 'day' && (
          <div className="flex-1 overflow-y-auto p-4">
            <h2 className="text-2xl font-semibold mb-4">
              {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>
            <div className="space-y-2">
              {selectedEvents.length === 0 ? (
                <div className="opacity-50 text-sm">No events</div>
              ) : (
                selectedEvents.map((e) => (
                  <div
                    key={e.id}
                    className="p-3 rounded-lg flex items-center gap-3"
                    style={{ backgroundColor: `${colorMap[e.color]}20` }}
                  >
                    <div className="w-1 h-12 rounded" style={{ backgroundColor: colorMap[e.color] }} />
                    <div className="flex-1">
                      <div className="font-semibold">{e.title}</div>
                      <div className="text-xs opacity-60">{e.time} • {e.duration} min • {e.calendar}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        {view === 'week' && (
          <div className="flex-1 p-4">
            <h2 className="text-lg font-semibold mb-4">Week View</h2>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }).map((_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - date.getDay() + i);
                const dateStr = date.toISOString().split('T')[0];
                const dayEvents = eventsByDate[dateStr] ?? [];
                return (
                  <div key={i} className={cn('p-2 rounded', theme === 'dark' ? 'bg-white/5' : 'bg-black/5')}>
                    <div className="text-xs font-semibold mb-2">{dayNames[date.getDay()]} {date.getDate()}</div>
                    {dayEvents.map((e) => (
                      <div
                        key={e.id}
                        className="text-[10px] p-1 rounded mb-1 text-white truncate"
                        style={{ backgroundColor: colorMap[e.color] }}
                      >
                        {e.time} {e.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {view === 'year' && (
          <div className="flex-1 p-4 grid grid-cols-3 gap-4 overflow-y-auto">
            {monthNames.map((m, mi) => (
              <div key={m} className="space-y-1">
                <div className="text-sm font-semibold mb-2">{m}</div>
                <div className="grid grid-cols-7 gap-0.5 text-[8px]">
                  {Array.from({ length: 31 }).map((_, d) => {
                    const date = new Date(year, mi, d + 1);
                    if (date.getMonth() !== mi) return <div key={d} />;
                    const dateStr = date.toISOString().split('T')[0];
                    const hasEvent = (eventsByDate[dateStr]?.length ?? 0) > 0;
                    const isToday = date.toDateString() === today.toDateString();
                    return (
                      <div
                        key={d}
                        className={cn(
                          'aspect-square flex items-center justify-center rounded',
                          isToday && 'bg-red-500 text-white',
                          hasEvent && !isToday && 'bg-blue-500 text-white',
                          !hasEvent && !isToday && 'opacity-40'
                        )}
                      >{d + 1}</div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export { Calendar };
