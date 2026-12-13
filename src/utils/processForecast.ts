import type { ForecastResponse } from '../api/weather';

export interface ForecastItem {
  /** ISO date, e.g. "2026-12-15" (city-local) */
  date: string;
  /** Human-friendly label: "Today", "Tomorrow", "Mon 15" */
  label: string;
  icon: string;
  description: string;
  maxTemp: number;
  minTemp: number;
}

interface DayBucket {
  temps: number[];
  /** Slot closest to midday — the most representative icon for the day. */
  noonItem: ForecastResponse['list'][number] | null;
}

function hourOf(dtTxt: string): number {
  return Number(dtTxt.split(" ")[1]?.slice(0, 2) ?? 0);
}

function labelForDate(date: string, index: number): string {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  // Parse at noon to avoid timezone drift when converting the ISO date.
  const d = new Date(`${date}T12:00:00`);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

/**
 * Groups the 3-hourly forecast (40 slots) into daily summaries.
 * - min/max are computed across all slots of the day
 * - the icon/description come from the slot closest to 12:00
 *   (the old code used the first slot of the day, which was often midnight)
 */
export function processForecastData(forecastData: ForecastResponse | null | undefined): ForecastItem[] {
  if (!forecastData?.list) return [];

  const days = new Map<string, DayBucket>();

  for (const item of forecastData.list) {
    const date = String(item.dt_txt ?? "").split(" ")[0];
    if (!date) continue;

    const bucket = days.get(date) ?? { temps: [], noonItem: null };
    bucket.temps.push(item.main.temp);

    if (
      !bucket.noonItem ||
      Math.abs(hourOf(item.dt_txt) - 12) <
        Math.abs(hourOf(bucket.noonItem.dt_txt) - 12)
    ) {
      bucket.noonItem = item;
    }
    days.set(date, bucket);
  }

  return Array.from(days.entries())
    .slice(0, 5)
    .map(([date, bucket], index) => ({
      date,
      label: labelForDate(date, index),
      icon: bucket.noonItem?.weather[0]?.icon ?? "",
      description: bucket.noonItem?.weather[0]?.description ?? "",
      maxTemp: Math.max(...bucket.temps),
      minTemp: Math.min(...bucket.temps),
    }));
}