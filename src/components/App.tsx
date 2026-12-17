import { useEffect, useRef, useState } from "react";
import WeatherCard from "./WeatherCard";
import Forecast from "./Forecast";
import UnitToggle from "./UnitToggle";
import { SearchIcon, RefreshIcon, AlertIcon, SunIcon } from "./icons";
import { processForecastData } from "../utils/processForecast";
import type { ForecastItem } from "../utils/processForecast";
import { getCurrentWeather, getForecast } from "../api/weather";
import type { CurrentWeather } from "../api/weather";
import { storage } from "../utils/storage";
import { getWeatherTheme } from "../utils/weatherTheme";

export default function App() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [apiKeyLoaded, setApiKeyLoaded] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [city, setCity] = useState("");
  const [unit, setUnit] = useState<'metric' | 'imperial'>("metric");
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Guards against out-of-order responses when searches overlap.
  const requestId = useRef(0);

  // Load API key, unit, and last city on mount
  useEffect(() => {
    let cancelled = false;
    storage.get(["apiKey", "unit", "lastCity"]).then((result) => {
      if (cancelled) return;
      setApiKey((result.apiKey as string) || null);
      if (result.unit === 'metric' || result.unit === 'imperial') {
        setUnit(result.unit);
      }
      if (result.lastCity) setCity(result.lastCity as string);
    }).catch(() => {
      if (!cancelled) {
        setSettingsError("Unable to read saved settings. Check extension storage and reload.");
      }
    }).finally(() => {
      if (!cancelled) setApiKeyLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist city and unit (single source of truth for storage writes)
  useEffect(() => {
    if (city) storage.set({ lastCity: city });
  }, [city]);
  useEffect(() => {
    storage.set({ unit });
  }, [unit]);

  const searchWeather = async () => {
    const query = city.trim();
    if (!query || !apiKey) return;

    const id = ++requestId.current;
    setLoading(true);
    setError("");

    try {
      const [currentData, forecastData] = await Promise.all([
        getCurrentWeather(query, unit, apiKey),
        getForecast(query, unit, apiKey),
      ]);

      // Ignore stale responses from an older search.
      if (id !== requestId.current) return;

      setWeather(currentData);
      setForecast(processForecastData(forecastData));
    } catch (e) {
      if (id !== requestId.current) return;
      setWeather(null);
      setForecast([]);
      setError(e instanceof Error ? e.message : "Failed to fetch weather data.");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const theme = getWeatherTheme(weather?.weather[0]?.main, weather?.weather[0]?.icon);
  const openSettings = () => {
    if (typeof chrome !== "undefined" && chrome.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open("options.html", "_blank", "noopener,noreferrer");
    }
  };

  if (apiKeyLoaded && (settingsError || !apiKey)) {
    return (
      <div className="min-h-[500px] bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-6">
        <div className="max-w-[320px] text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white/10 ring-1 ring-white/15 flex items-center justify-center">
            <SunIcon className="w-7 h-7 text-amber-300" />
          </div>
          <h1 className="text-lg font-semibold text-white">
            {settingsError ? "Settings unavailable" : "API key required"}
          </h1>
          <p className="text-sm text-slate-300">
            {settingsError || "Add your free OpenWeather API key to start checking the weather."}
          </p>
          <button
            type="button"
            onClick={openSettings}
            className="w-full rounded-xl bg-white text-slate-900 font-semibold px-4 py-2.5 text-sm hover:bg-slate-100 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            Open Settings
          </button>
          <p className="text-xs text-slate-400">
            Don&apos;t have a key?{" "}
            <a
              href="https://home.openweathermap.org/api_keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-300 underline hover:text-sky-200"
            >
              Get one here
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-[500px] bg-gradient-to-br ${theme} p-4 flex flex-col gap-4 transition-colors duration-500`}
    >
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SunIcon className="w-5 h-5 text-amber-300" />
          <h1 className="text-sm font-bold tracking-wide text-white">
            Tugo&apos;s Weather
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <UnitToggle unit={unit} onUnitChange={setUnit} />
          <button
            type="button"
            aria-label="Open settings"
            onClick={openSettings}
            className="rounded-full bg-white/10 p-1.5 text-white/80 ring-1 ring-white/15 hover:bg-white/20 hover:text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Search */}
      <form
        role="search"
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          searchWeather();
        }}
      >
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 pointer-events-none" />
          <input
            type="text"
            value={city}
            disabled={loading}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search for a city…"
            aria-label="City name"
            className="w-full rounded-xl bg-white/10 ring-1 ring-white/15 pl-9 pr-3 py-2 text-sm text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/60 focus:bg-white/15 transition disabled:opacity-50"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !city.trim()}
          aria-label={loading ? "Loading" : "Search"}
          className="rounded-xl bg-white text-slate-900 px-3.5 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          {loading ? (
            <RefreshIcon className="w-4 h-4 animate-spin" />
          ) : (
            <SearchIcon className="w-4 h-4" />
          )}
        </button>
      </form>

      {/* Status region: announced to screen readers */}
      <div aria-live="polite" className="flex-1 flex flex-col gap-4">
        {loading && (
          <div className="space-y-3" aria-label="Loading weather data">
            <div className="rounded-2xl bg-white/10 ring-1 ring-white/15 p-5 animate-pulse">
              <div className="h-4 w-32 rounded bg-white/20 mb-3" />
              <div className="h-12 w-24 rounded bg-white/20" />
            </div>
            <div className="rounded-2xl bg-white/10 ring-1 ring-white/15 p-4 animate-pulse space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-8 rounded bg-white/15" />
              ))}
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl bg-red-500/20 ring-1 ring-red-400/30 p-4 flex items-start gap-3">
            <AlertIcon className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-100">Couldn&apos;t load weather</p>
              <p className="text-sm text-red-200/80">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && weather && (
          <>
            <WeatherCard weather={weather} unit={unit} />
            <Forecast forecast={forecast} unit={unit} />
          </>
        )}

        {!loading && !error && !weather && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
            <SunIcon className="w-10 h-10 text-white/40 mb-3" />
            <p className="text-sm font-medium text-white/80">
              {city ? "Search a city to see the weather" : "Search for a city to get started"}
            </p>
            <p className="mt-1 text-xs text-white/50">
              Current conditions and a 5-day forecast, right in your toolbar.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}