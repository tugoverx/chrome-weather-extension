import type { ForecastItem } from '../utils/processForecast';

interface ForecastProps {
  forecast: ForecastItem[];
  unit: 'metric' | 'imperial';
}

export default function Forecast({ forecast, unit }: ForecastProps) {
  if (forecast.length === 0) return null;

  const formatTemp = (temp: number) =>
    `${Math.round(temp)}°${unit === 'metric' ? 'C' : 'F'}`;

  return (
    <section
      aria-label="5-day forecast"
      className="rounded-2xl bg-white/10 p-4 text-white shadow-xl ring-1 ring-white/15 backdrop-blur-md"
    >
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/60">
        5-Day Forecast
      </h3>
      <ul className="space-y-1">
        {forecast.map((item) => (
          <li
            key={item.date}
            className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 hover:bg-white/10 transition-colors"
          >
            <span className="w-20 shrink-0 text-sm font-medium">{item.label}</span>
            <span
              className="hidden sm:block flex-1 truncate text-xs text-white/60 capitalize"
              title={item.description}
            >
              {item.description}
            </span>
            <div className="flex items-center shrink-0">
              <img
                src={`https://openweathermap.org/img/wn/${item.icon}.png`}
                alt={item.description || 'Forecast icon'}
                className="w-9 h-9"
                loading="lazy"
              />
              <span className="ml-1 text-sm tabular-nums">
                <span className="font-semibold">{formatTemp(item.maxTemp)}</span>
                <span className="text-white/60"> / {formatTemp(item.minTemp)}</span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}