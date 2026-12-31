import { useEffect, useState } from "react";
import sprite from "@/assets/nyan-cat.asset.json";

/** Small, silent flybys, with long quiet stretches between visits. */
export function NyanCat() {
  const [playing, setPlaying] = useState(false);
  const [flight, setFlight] = useState<{ top: number } | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!preference.matches);
    const onChange = () => setPlaying(!preference.matches);
    preference.addEventListener("change", onChange);
    return () => preference.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!playing) {
      setFlight(null);
      return;
    }
    let timer = 0;
    let landing = 0;
    const schedule = (first: boolean) => {
      timer = window.setTimeout(() => {
        setFlight({ top: 12 + Math.random() * 60 });
        landing = window.setTimeout(() => {
          setFlight(null);
          schedule(false);
        }, 8000);
      }, first ? 12000 + Math.random() * 12000 : 35000 + Math.random() * 30000);
    };
    schedule(true);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(landing);
    };
  }, [playing]);

  return (
    <>
      {flight && (
        <div
          aria-hidden="true"
          data-testid="nyan-cat"
          className="nyan-flight pointer-events-none fixed left-0 z-[8500]"
          style={{ top: `${flight.top}%` }}
        >
          <img src={sprite.url} alt="" width={96} height={32} className="nyan-bob pixelated block" />
        </div>
      )}
      <button
        type="button"
        onClick={() => setPlaying((value) => !value)}
        className="bevel-out absolute bottom-[40px] right-2 z-[9500] px-2 py-1 font-sans text-[10px]"
      >
        {playing ? "Pause Nyan Cat" : "Play Nyan Cat"}
      </button>
    </>
  );
}