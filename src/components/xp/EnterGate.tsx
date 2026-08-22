import { useEffect, useRef, useState } from "react";

/** Gray boot screen with an ENTER button that flees the cursor. */
export function EnterGate({ onEnter }: { onEnter: () => void }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [taunt, setTaunt] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const flees = useRef(0);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = btn.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = cx - e.clientX;
      const dy = cy - e.clientY;
      const dist = Math.hypot(dx, dy);
      if (dist > 130) return;
      const push = (150 - Math.min(dist, 150)) * 1.4;
      const ang = Math.atan2(dy, dx);
      flees.current += 1;
      if (flees.current % 9 === 0) setTaunt((t) => t + 1);
      setPos((p) => ({
        x: clamp(p.x + Math.cos(ang) * push, -window.innerWidth / 2 + 90, window.innerWidth / 2 - 90),
        y: clamp(p.y + Math.sin(ang) * push, -window.innerHeight / 2 + 70, window.innerHeight / 2 - 90),
      }));
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const taunts = [
    "too slow",
    "skill issue",
    "almost! not really",
    "have you tried using a mouse",
    "my grandma was faster",
  ];

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-xp-face-dark">
      <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:repeating-linear-gradient(0deg,var(--color-xp-shadow)_0_1px,transparent_1px_3px)]" />
      <h1 className="mb-3 px-6 text-center font-pixel text-[18px] leading-relaxed text-foreground sm:text-[26px]">
        WELCOME TO TROLL95
      </h1>
      <p className="mb-2 max-w-md px-6 text-center font-terminal text-[20px] text-foreground">
        Click ENTER to continue. It is right there. Just click it.
      </p>
      <p className="h-6 font-pixel text-[10px] text-xp-red">
        {taunt > 0 ? taunts[(taunt - 1) % taunts.length] : ""}
      </p>

      <button
        ref={btn}
        type="button"
        onClick={onEnter}
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
        className="bevel-out mt-6 px-8 py-3 font-pixel text-[13px] text-foreground transition-transform duration-100 ease-out active:bevel-in"
      >
        ENTER
      </button>

      <button
        type="button"
        onClick={onEnter}
        className="absolute bottom-3 right-3 font-terminal text-[13px] text-xp-shadow underline"
      >
        i give up, let me in
      </button>
    </div>
  );
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}
