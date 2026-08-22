import { useState } from "react";

type Tile = { id: number; light: boolean; fading: boolean };

const makeTiles = (): Tile[] =>
  Array.from({ length: 9 }, (_, i) => ({
    id: i,
    light: i === 1 || i === 4 || i === 7,
    fading: false,
  }));

/** "Select all traffic lights" — new traffic lights fade in forever. */
export function EndlessCaptcha() {
  const [tiles, setTiles] = useState<Tile[]>(makeTiles);
  const [clicks, setClicks] = useState(0);
  const [nextId, setNextId] = useState(9);

  const click = (id: number) => {
    setClicks((c) => c + 1);
    setTiles((prev) => {
      const cleared = prev.map((t) => (t.id === id ? { ...t, light: false } : t));
      const empties = cleared.filter((t) => !t.light);
      const grow = empties.length > 0 ? 1 + (Math.random() < 0.5 ? 1 : 0) : 0;
      const picks = empties.sort(() => Math.random() - 0.5).slice(0, grow);
      return cleared.map((t) =>
        picks.some((p) => p.id === t.id) ? { ...t, light: true, fading: true } : t,
      );
    });
    setNextId((n) => n + 1);
  };

  return (
    <div>
      <div className="title-gradient mb-2 px-2 py-1 font-sans text-[11px] text-xp-title-text">
        Select all squares with <b>traffic lights</b>
      </div>
      <div className="bevel-in grid grid-cols-3 gap-[2px] p-[2px]">
        {tiles.map((t) => (
          <button
            key={`${t.id}-${nextId}`}
            type="button"
            onClick={() => click(t.id)}
            aria-label={t.light ? "traffic light tile" : "empty tile"}
            className="relative flex h-[62px] items-center justify-center bg-xp-face-dark [background-image:repeating-linear-gradient(45deg,var(--color-xp-face)_0_6px,transparent_6px_12px)]"
          >
            {t.light && (
              <span
                className={`pixelated font-pixel text-[26px] leading-none ${
                  t.fading ? "animate-in fade-in duration-[1200ms]" : ""
                }`}
              >
                🚦
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="font-terminal text-[15px] text-muted-foreground">
          attempts: {clicks} · almost there
        </span>
        <button
          type="button"
          onClick={() => click(Math.floor(Math.random() * 9))}
          className="bevel-out px-3 py-[3px] font-sans text-[11px] active:bevel-in"
        >
          VERIFY
        </button>
      </div>
    </div>
  );
}
