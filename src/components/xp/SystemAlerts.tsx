import { useEffect, useState } from "react";

const ALERTS = [
  { icon: "🔋", title: "Battery critically low", body: "0% remaining. Plug in your charger. Also your posture is bad." },
  { icon: "⚠️", title: "System32 has feelings", body: "A folder you deleted in 2009 wants to talk." },
  { icon: "🖨️", title: "Printer error", body: "You do not own a printer. It is still out of paper." },
  { icon: "🔊", title: "Audio device disconnected", body: "Your headphones are plugged into the monitor. Somehow." },
  { icon: "🌐", title: "Internet Explorer 6 update", body: "A newer version of a worse browser is available." },
  { icon: "💾", title: "Disk almost full", body: "Windows needs 4 MB. You have 4 MB. This is still a problem." },
];

/** Fake OS-style toasts that mimic system notifications. */
export function SystemAlerts({ active }: { active: boolean }) {
  const [queue, setQueue] = useState<{ id: number; i: number }[]>([]);

  useEffect(() => {
    if (!active) return;
    let id = 0;
    const spawn = () => {
      const next = { id: id++, i: Math.floor(Math.random() * ALERTS.length) };
      setQueue((q) => [...q.slice(-2), next]);
      window.setTimeout(() => setQueue((q) => q.filter((a) => a.id !== next.id)), 9000);
    };
    const int = window.setInterval(spawn, 11000);
    const first = window.setTimeout(spawn, 4000);
    return () => {
      window.clearInterval(int);
      window.clearTimeout(first);
    };
  }, [active]);

  return (
    <div className="pointer-events-none fixed bottom-12 right-2 z-[8000] flex flex-col gap-2">
      {queue.map((a) => {
        const alert = ALERTS[a.i]!;
        return (
          <div
            key={a.id}
            className="bevel-out pointer-events-auto w-[268px] animate-in slide-in-from-right shadow-[3px_3px_0_0_var(--color-xp-shadow)]"
          >
            <div className="title-gradient flex items-center px-1 py-0.5">
              <span className="flex-1 font-sans text-[10px] font-bold text-xp-title-text">
                {alert.title}
              </span>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setQueue((q) => [...q, { id: Math.random(), i: (a.i + 1) % ALERTS.length }])}
                className="bevel-out h-[11px] w-[11px] text-[7px] leading-[7px]"
              >
                x
              </button>
            </div>
            <div className="flex gap-2 p-2">
              <span className="pixelated text-[18px]">{alert.icon}</span>
              <p className="font-sans text-[11px] leading-tight">{alert.body}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
