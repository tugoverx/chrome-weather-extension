import { useState, useEffect } from "react";
import { storage } from "../utils/storage";
import { SunIcon, AlertIcon } from "../components/icons";

/**
 * Options page component.
 *
 * Note: the React root is mounted once in src/options.tsx — this file
 * previously also called ReactDOM.createRoot at the bottom, which
 * double-mounted the app (React warning + duplicated DOM).
 */
export default function Options() {
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState<"loading" | "idle" | "saving" | "saved" | "error">("loading");

  useEffect(() => {
    storage.get(["apiKey"]).then((result) => {
      if (result.apiKey) setApiKey(result.apiKey as string);
      setStatus("idle");
    }).catch(() => {
      setStatus("error");
    });
  }, []);

  const saveApiKey = async () => {
    const key = apiKey.trim();
    if (!key || status === "saving") return;
    setStatus("saving");
    try {
      await storage.set({ apiKey: key });
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-start justify-center py-16 px-4">
      <main className="w-full max-w-md space-y-6">
        <header className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 ring-1 ring-white/15 flex items-center justify-center">
            <SunIcon className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Weather Extension Settings</h1>
            <p className="text-sm text-slate-400">
              Your key is stored locally in the browser — never sent anywhere except OpenWeather.
            </p>
          </div>
        </header>

        <form
          className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-5 space-y-4 backdrop-blur-md"
          onSubmit={(e) => {
            e.preventDefault();
            saveApiKey();
          }}
        >
          <label htmlFor="apiKey" className="block text-sm font-medium text-slate-200">
            OpenWeather API key
          </label>
          <div className="flex gap-2">
            <input
              id="apiKey"
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setStatus("idle");
              }}
              placeholder="Enter your API key"
              disabled={status === "loading" || status === "saving"}
              autoComplete="off"
              spellCheck={false}
              className="flex-1 rounded-xl bg-white/10 ring-1 ring-white/15 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400/60 transition"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              aria-pressed={showKey}
              disabled={status === "loading" || status === "saving"}
              className="rounded-xl bg-white/10 ring-1 ring-white/15 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/20 hover:text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
            >
              {showKey ? "Hide" : "Show"}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={!apiKey.trim() || status === "loading" || status === "saving"}
              className="rounded-xl bg-sky-500 hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              {status === "saving" ? "Saving…" : "Save API key"}
            </button>
            {status === "loading" && (
              <span role="status" className="text-sm text-slate-400">Loading saved key…</span>
            )}
            {status === "saved" && (
              <span role="status" className="text-sm font-medium text-emerald-400">
                ✓ Saved on this device
              </span>
            )}
            {status === "error" && (
              <span role="alert" className="flex items-center gap-1 text-sm text-red-400">
                <AlertIcon className="w-4 h-4" /> Unable to load or save the key. Check browser storage and try again.
              </span>
            )}
          </div>
        </form>

        <p className="text-sm text-slate-400">
          Don&apos;t have a key?{" "}
          <a
            href="https://home.openweathermap.org/api_keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-400 underline hover:text-sky-300"
          >
            Get one here (free tier works)
          </a>
        </p>
      </main>
    </div>
  );
}