import { useEffect, useRef } from "react";

/** A white, black-rimmed retro pointer with a small mind of its own. */
export function DriftingCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = cursorRef.current;
    if (!element) return;

    document.body.classList.add("troll-cursor-active");
    const target = { x: 0, y: 0 };
    let driftX = 0;
    let driftY = 0;
    let glitchX = 0;
    let glitchY = 0;
    let glitchUntil = 0;
    let lastMove = performance.now();
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      lastMove = performance.now();
      element.style.opacity = "1";
      // Even deliberate movement occasionally gets a tiny, unwanted nudge.
      if (Math.random() < 0.08) {
        glitchX = (Math.random() - 0.5) * 10;
        glitchY = (Math.random() - 0.5) * 10;
        glitchUntil = lastMove + 120 + Math.random() * 180;
      }
    };

    const animate = (now: number) => {
      const idleTime = now - lastMove;
      const idleAmount = idleTime > 450 ? Math.min(idleTime / 1800, 1) : 0.25;
      const wanderX = Math.sin(now / 730) * 3 * idleAmount;
      const wanderY = Math.cos(now / 910) * 2.4 * idleAmount;
      if (now > glitchUntil) {
        glitchX = 0;
        glitchY = 0;
      }
      driftX += (wanderX + glitchX - driftX) * 0.09;
      driftY += (wanderY + glitchY - driftY) * 0.09;
      element.style.transform = `translate3d(${target.x + driftX}px, ${target.y + driftY}px, 0)`;
      frame = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    frame = window.requestAnimationFrame(animate);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(frame);
      document.body.classList.remove("troll-cursor-active");
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-testid="drifting-cursor"
      className="pointer-events-none fixed left-0 top-0 z-[10000] opacity-0"
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
    >
      <svg width="25" height="33" viewBox="0 0 25 33" className="block" shapeRendering="crispEdges">
        <path
          d="M2 2 L2 28 L8 22 L13 32 L17 30 L12 20 L23 20 Z"
          fill="var(--color-xp-light)"
          stroke="var(--color-foreground)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
