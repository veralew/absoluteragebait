import { useEffect, useState } from "react";

/** A loading bar that regularly loses progress. Never reaches 100 quickly. */
export function TrollProgress({
  label = "Loading...",
  onDone,
  speed = 4,
}: {
  label?: string;
  onDone?: () => void;
  speed?: number;
}) {
  const [pct, setPct] = useState(2);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPct((p) => {
        if (p >= 100) return p;
        const roll = Math.random();
        let next = p;
        if (roll < 0.32) next = Math.max(0, p - Math.random() * 28);
        else if (roll < 0.45) next = p;
        else next = p + Math.random() * speed;
        if (p > 92 && Math.random() < 0.7) next = Math.max(12, p - 40);
        return Math.min(100, next);
      });
    }, 220);
    return () => window.clearInterval(id);
  }, [speed]);

  useEffect(() => {
    if (pct >= 100 && onDone) onDone();
  }, [pct, onDone]);

  return (
    <div>
      <p className="mb-1 font-sans text-[11px]">
        {label} {Math.floor(pct)}%
      </p>
      <div className="bevel-in h-[18px] w-full p-[2px]">
        <div className="flex h-full gap-[2px] overflow-hidden">
          {Array.from({ length: Math.floor(pct / 4) }).map((_, i) => (
            <span key={i} className="h-full w-[8px] shrink-0 bg-xp-select" />
          ))}
        </div>
      </div>
      <p className="mt-1 font-terminal text-[14px] text-muted-foreground">
        estimated time remaining: {Math.floor(Math.random() * 900) + 100} minutes
      </p>
    </div>
  );
}
