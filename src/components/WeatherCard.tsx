import type { ReactNode } from 'react';
import type { CurrentWeather } from '../api/weather';
import { DropletIcon, WindIcon, ThermometerIcon, EyeIcon } from './icons';

interface WeatherCardProps {
  weather: CurrentWeather;
  unit: 'metric' | 'imperial';
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/10">
      <span className="text-white/70">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-white/60">{label}</p>
        <p className="text-sm font-semibold text-white truncate">{value}</p>
      </div>
    </div>
  );
}

export default function WeatherCard({ weather, unit }: WeatherCardProps) {
  const tempUnit = unit === 'metric' ? 'C' : 'F';
  const windUnit = unit === 'metric' ? 'm/s' : 'mph';
  const condition = weather.weather[0];

  const updated = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <section
      aria-label={`Current weather for ${weather.name}`}
      className="rounded-2xl bg-white/10 p-5 text-white shadow-xl ring-1 ring-white/15 backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold truncate" title={weather.name}>
            {weather.name}
          </h2>
          <p className="text-sm text-white/70 capitalize">{condition.description}</p>
          <p className="mt-1 text-[11px] text-white/50">Updated {updated}</p>
        </div>
        <img
          src={`https://openweathermap.org/img/wn/${condition.icon}@2x.png`}
          alt={`${condition.description} icon`}
          className="w-20 h-20 -mt-1 drop-shadow-lg"
        />
      </div>

      <div className="mt-2 flex items-end gap-3">
        <p className="text-6xl font-extralight leading-none tracking-tight">
          {Math.round(weather.main.temp)}
          <span className="text-3xl align-top text-white/80">°{tempUnit}</span>
        </p>
        <p className="mb-1 flex items-center gap-1 text-sm text-white/70">
          <ThermometerIcon className="w-3.5 h-3.5" />
          Feels like {Math.round(weather.main.feels_like)}°{tempUnit}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat
          icon={<DropletIcon className="w-4 h-4" />}
          label="Humidity"
          value={`${weather.main.humidity}%`}
        />
        <Stat
          icon={<WindIcon className="w-4 h-4" />}
          label="Wind"
          value={`${Math.round(weather.wind.speed)} ${windUnit}`}
        />
        <Stat
          icon={<EyeIcon className="w-4 h-4" />}
          label="Pressure"
          value={`${weather.main.pressure} hPa`}
        />
      </div>
    </section>
  );
}