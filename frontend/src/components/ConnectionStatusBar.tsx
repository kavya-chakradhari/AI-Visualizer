import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw, Wifi, WifiOff, Loader2 } from "lucide-react";
import { fetchHealth } from "../api/index.js";
import { BASE_URL } from "../api/config.js";

type ConnectionState = "checking" | "connected" | "disconnected";

export const ConnectionStatusBar: React.FC = () => {
  const [status, setStatus] = useState<ConnectionState>("checking");
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [version, setVersion] = useState<string | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<string | null>(null);

  const checkConnection = useCallback(async () => {
    setStatus("checking");
    const startedAt = performance.now();
    try {
      const health = await fetchHealth();
      const elapsed = Math.round(performance.now() - startedAt);
      setStatus("connected");
      setLatencyMs(elapsed);
      setVersion(health.version || null);
      setErrorDetail(null);
      setLastChecked(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (err: unknown) {
      setStatus("disconnected");
      setLatencyMs(null);
      const msg = err instanceof Error ? err.message : "Unable to reach backend";
      setErrorDetail(msg);
      setLastChecked(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    }
  }, []);

  useEffect(() => {
    void checkConnection();
    const timer = setInterval(() => {
      void checkConnection();
    }, 30_000);
    return () => clearInterval(timer);
  }, [checkConnection]);

  return (
    <footer
      role="status"
      aria-live="polite"
      className="border-t border-app-border bg-app-surface/70 backdrop-blur-sm text-xs text-app-muted"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {status === "connected" && (
            <>
              <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <Wifi className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
              <span className="font-medium text-emerald-400">Backend Connected</span>
              {latencyMs !== null && (
                <span className="font-mono text-[11px] text-app-muted">({latencyMs}ms)</span>
              )}
              {version && (
                <span className="hidden sm:inline font-mono text-[11px] text-app-muted">
                  • API v{version}
                </span>
              )}
            </>
          )}

          {status === "checking" && (
            <>
              <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin flex-shrink-0" aria-hidden="true" />
              <span className="font-medium text-amber-400">Connecting to backend...</span>
            </>
          )}

          {status === "disconnected" && (
            <>
              <span className="inline-flex rounded-full h-2.5 w-2.5 bg-rose-500 flex-shrink-0" />
              <WifiOff className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" aria-hidden="true" />
              <span className="font-medium text-rose-400">Backend Disconnected</span>
              {errorDetail && (
                <span className="hidden md:inline truncate max-w-md text-[11px] text-rose-300/80">
                  — {errorDetail}
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="hidden sm:inline font-mono text-[11px] text-app-muted truncate max-w-[260px]">
            API: {BASE_URL}
          </span>
          {lastChecked && (
            <span className="hidden md:inline text-[11px] text-app-muted">
              Checked {lastChecked}
            </span>
          )}
          <button
            type="button"
            onClick={() => void checkConnection()}
            disabled={status === "checking"}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-app-bg hover:brightness-125 border border-app-border text-[11px] font-medium text-app-text disabled:opacity-50 transition-all"
            title="Check backend connection"
          >
            <RefreshCw className={`w-3 h-3 ${status === "checking" ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
