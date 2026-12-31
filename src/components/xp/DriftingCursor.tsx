import { useEffect, useRef } from "react";

/** A white, black-rimmed retro pointer with a small mind of its own. */
export function DriftingCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailsRef = useRef<(HTMLDivElement | null)[]>([]);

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
    let trailUntil = 0;
    let nextTrail = 0;
    let lastSample = 0;
    const history: { x: number; y: number }[] = [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onMove = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      lastMove = performance.now();
      element.style.opacity = "1";
      if (!reducedMotion.matches && lastMove > nextTrail && Math.random() < 0.035) {
        trailUntil = lastMove + 1100;
        nextTrail = lastMove + 5000;
      }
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
      const wanderX = Math.sin(now / 730) * 4.2 * idleAmount;
      const wanderY = Math.cos(now / 910) * 3.3 * idleAmount;
      if (now > glitchUntil) {
        glitchX = 0;
        glitchY = 0;
      }
      driftX += (wanderX + glitchX - driftX) * 0.09;
      driftY += (wanderY + glitchY - driftY) * 0.09;
      const x = target.x + (reducedMotion.matches ? 0 : driftX);
      const y = target.y + (reducedMotion.matches ? 0 : driftY);
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (now - lastSample > 40) {
        history.unshift({ x, y });
        history.length = Math.min(history.length, 8);
        lastSample = now;
      }
      trailsRef.current.forEach((trail, index) => {
        if (!trail) return;
        const point = history[index + 1];
        const visible = !reducedMotion.matches && now < trailUntil && now - lastMove < 150 && point;
        trail.style.opacity = visible ? String(0.32 - index * 0.045) : "0";
        if (point) trail.style.transform = `translate3d(${point.x}px, ${point.y}px, 0)`;
      });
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
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          ref={(element) => { trailsRef.current[index] = element; }}
          aria-hidden="true"
          data-testid="cursor-trail"
          className="pointer-events-none fixed left-0 top-0 z-[9999] opacity-0"
        >
          <RetroPointer />
        </div>
      ))}
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-testid="drifting-cursor"
      className="pointer-events-none fixed left-0 top-0 z-[10000] opacity-0"
      style={{ transform: "translate3d(-100px, -100px, 0)" }}
    >
      <RetroPointer />
    </div>
    </>
  );
}

function RetroPointer() {
  return (
      <svg width="25" height="33" viewBox="0 0 25 33" className="block" shapeRendering="crispEdges">
        <path
          d="M2 2 L2 28 L8 22 L13 32 L17 30 L12 20 L23 20 Z"
          fill="var(--color-xp-light)"
          stroke="var(--color-foreground)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
  );
}
