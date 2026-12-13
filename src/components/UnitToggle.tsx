interface UnitToggleProps {
  unit: 'metric' | 'imperial';
  onUnitChange: (unit: 'metric' | 'imperial') => void;
}

/**
 * Segmented °C / °F control.
 *
 * Previously this was a single button showing the *current* unit, which
 * was ambiguous (did clicking switch to the other unit?) and it also
 * wrote to chrome.storage directly, duplicating the persistence that
 * App.tsx already handles. Persistence now lives in App.tsx only.
 */
export default function UnitToggle({ unit, onUnitChange }: UnitToggleProps) {
  const options: Array<{ value: 'metric' | 'imperial'; label: string }> = [
    { value: 'metric', label: '°C' },
    { value: 'imperial', label: '°F' },
  ];

  return (
    <div
      role="group"
      aria-label="Temperature unit"
      className="flex rounded-full bg-white/10 p-0.5 backdrop-blur-sm ring-1 ring-white/15"
    >
      {options.map((option) => {
        const active = unit === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onUnitChange(option.value)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
              active
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}