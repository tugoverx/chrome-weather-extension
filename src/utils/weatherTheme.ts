/**
 * Maps an OpenWeather condition (+ day/night from the icon code) to a
 * premium Tailwind gradient used as the popup background.
 *
 * Note: every class string must appear verbatim so Tailwind's JIT
 * compiler can pick it up.
 */
export function getWeatherTheme(
  conditionMain: string | undefined,
  iconCode: string | undefined
): string {
  const isNight = iconCode?.endsWith("n");

  switch (conditionMain) {
    case "Clear":
      return isNight
        ? "from-slate-950 via-indigo-950 to-slate-900"
        : "from-sky-400 via-blue-500 to-indigo-600";
    case "Clouds":
      return isNight
        ? "from-slate-800 via-slate-900 to-slate-950"
        : "from-slate-400 via-slate-500 to-slate-700";
    case "Rain":
    case "Drizzle":
      return "from-slate-700 via-blue-800 to-slate-900";
    case "Thunderstorm":
      return "from-slate-800 via-purple-950 to-slate-950";
    case "Snow":
      return "from-slate-500 via-blue-400 to-slate-600";
    case "Atmosphere":
      return "from-zinc-600 via-zinc-700 to-slate-800";
    default:
      return "from-blue-900 via-indigo-900 to-slate-900";
  }
}