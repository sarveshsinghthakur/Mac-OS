import { useState, useEffect } from 'react';
import { useSystemStore } from '@/store/systemStore';
import { cn } from '@/utils';

interface HourlyForecast {
  hour: string;
  temp: number;
  condition: string;
  emoji: string;
  precip: number;
}

interface DailyForecast {
  day: string;
  high: number;
  low: number;
  condition: string;
  emoji: string;
}

const HOURLY: HourlyForecast[] = [
  { hour: 'Now', temp: 68, condition: 'Partly Cloudy', emoji: '⛅', precip: 0 },
  { hour: '1PM', temp: 70, condition: 'Partly Cloudy', emoji: '⛅', precip: 0 },
  { hour: '2PM', temp: 71, condition: 'Sunny', emoji: '☀️', precip: 0 },
  { hour: '3PM', temp: 72, condition: 'Sunny', emoji: '☀️', precip: 0 },
  { hour: '4PM', temp: 71, condition: 'Sunny', emoji: '☀️', precip: 0 },
  { hour: '5PM', temp: 69, condition: 'Partly Cloudy', emoji: '⛅', precip: 10 },
  { hour: '6PM', temp: 66, condition: 'Cloudy', emoji: '☁️', precip: 20 },
  { hour: '7PM', temp: 63, condition: 'Cloudy', emoji: '☁️', precip: 20 },
  { hour: '8PM', temp: 60, condition: 'Partly Cloudy', emoji: '⛅', precip: 10 },
  { hour: '9PM', temp: 58, condition: 'Partly Cloudy', emoji: '⛅', precip: 0 },
  { hour: '10PM', temp: 56, condition: 'Clear', emoji: '🌙', precip: 0 },
  { hour: '11PM', temp: 55, condition: 'Clear', emoji: '🌙', precip: 0 },
];

const DAILY: DailyForecast[] = [
  { day: 'Today', high: 72, low: 55, condition: 'Partly Cloudy', emoji: '⛅' },
  { day: 'Tue', high: 75, low: 58, condition: 'Sunny', emoji: '☀️' },
  { day: 'Wed', high: 73, low: 60, condition: 'Sunny', emoji: '☀️' },
  { day: 'Thu', high: 68, low: 56, condition: 'Rain', emoji: '🌧️' },
  { day: 'Fri', high: 65, low: 54, condition: 'Rain', emoji: '🌧️' },
  { day: 'Sat', high: 70, low: 55, condition: 'Partly Cloudy', emoji: '⛅' },
  { day: 'Sun', high: 74, low: 58, condition: 'Sunny', emoji: '☀️' },
  { day: 'Mon', high: 76, low: 60, condition: 'Sunny', emoji: '☀️' },
  { day: 'Tue', high: 72, low: 57, condition: 'Partly Cloudy', emoji: '⛅' },
  { day: 'Wed', high: 68, low: 54, condition: 'Cloudy', emoji: '☁️' },
];

const Weather: React.FC = () => {
  const theme = useSystemStore((s) => s.theme);
  const [city, setCity] = useState('Cupertino');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const current = HOURLY[0];

  return (
    <div className="w-full h-full overflow-y-auto" style={{
      background: 'linear-gradient(180deg, #4a90d9 0%, #5ba3e0 30%, #7bb8e8 60%, #a8d0ec 100%)',
    }}>
      <div className="p-6 text-white">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-3xl font-light">{city}</h1>
          <div className="text-sm opacity-80">
            {time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </div>
        </div>
        <p className="text-sm opacity-80 mb-6">My Location</p>

        <div className="text-center mb-6">
          <div className="text-8xl mb-2">{current.emoji}</div>
          <div className="text-7xl font-thin mb-1">{current.temp}°</div>
          <div className="text-xl">{current.condition}</div>
          <div className="text-sm opacity-80 mt-1">H: 72° L: 55°</div>
        </div>

        <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 mb-4">
          <div className="text-sm font-semibold mb-3 opacity-90">
            {HOURLY[0].hour === 'Now' ? 'Hourly Forecast' : '—'}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {HOURLY.map((h, i) => (
              <div key={i} className="flex-shrink-0 flex flex-col items-center min-w-[44px]">
                <div className="text-xs opacity-90 mb-1">{h.hour}</div>
                <div className="text-2xl mb-1">{h.emoji}</div>
                <div className="text-sm font-semibold">{h.temp}°</div>
                {h.precip > 0 && (
                  <div className="text-[10px] text-cyan-200 mt-0.5">💧{h.precip}%</div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 mb-4">
          <div className="text-sm font-semibold mb-3 opacity-90">10-Day Forecast</div>
          <div>
            {DAILY.map((d, i) => (
              <div key={i} className="flex items-center py-1.5 border-b border-white/10 last:border-b-0">
                <div className="w-16 text-sm">{d.day}</div>
                <div className="text-xl w-8 text-center">{d.emoji}</div>
                <div className="flex-1 flex items-center gap-2 px-3">
                  <span className="text-xs opacity-70 w-8 text-right">{d.low}°</span>
                  <div className="flex-1 h-1 bg-white/20 rounded-full relative max-w-[140px]">
                    <div
                      className="absolute h-full rounded-full bg-gradient-to-r from-cyan-300 via-yellow-300 to-orange-400"
                      style={{
                        left: `${((d.low - 50) / 30) * 100}%`,
                        right: `${100 - ((d.high - 50) / 30) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-semibold w-8">{d.high}°</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <DetailCard label="UV Index" value="6" sublabel="High" emoji="☀️" />
          <DetailCard label="Sunset" value="7:42 PM" sublabel="Sunrise 6:18 AM" emoji="🌅" />
          <DetailCard label="Wind" value="8 mph" sublabel="SW" emoji="💨" />
          <DetailCard label="Precipitation" value="0.1 in" sublabel="in last 24h" emoji="💧" />
          <DetailCard label="Feels Like" value="68°" sublabel="Similar to actual" emoji="🌡️" />
          <DetailCard label="Humidity" value="62%" sublabel="Dew point 54°" emoji="💦" />
          <DetailCard label="Visibility" value="10 mi" sublabel="Clear" emoji="👁️" />
          <DetailCard label="Pressure" value="30.1 in" sublabel="Steady" emoji="🌀" />
        </div>
      </div>
    </div>
  );
};

const DetailCard: React.FC<{ label: string; value: string; sublabel: string; emoji: string }> = ({ label, value, sublabel, emoji }) => {
  return (
    <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 text-white">
      <div className="text-xs opacity-80 mb-1">{label}</div>
      <div className="flex items-center gap-2">
        <div className="text-2xl">{emoji}</div>
        <div>
          <div className="text-xl font-semibold">{value}</div>
          <div className="text-[10px] opacity-70">{sublabel}</div>
        </div>
      </div>
    </div>
  );
};

export { Weather };
