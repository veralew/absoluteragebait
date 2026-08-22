import { useEffect, useState } from "react";
import { TrollProgress } from "./TrollProgress";

/** Mandatory "Are you still there?" interrupter every 20 seconds. */
export function StillThere({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setOpen(true);
      setReady(false);
      setRound((r) => r + 1);
    }, 20000);
    return () => window.clearInterval(id);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => setReady(true), 5000);
    return () => window.clearTimeout(id);
  }, [open, round]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center bg-xp-shadow/60">
      <div className="bevel-out w-[360px] shadow-[5px_5px_0_0_var(--color-xp-shadow)]">
        <div className="title-gradient flex items-center px-1 py-0.5">
          <span className="flex-1 font-sans text-[11px] font-bold text-xp-title-text">
            Human Presence Verification
          </span>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setReady(true)}
            className="bevel-out h-[9px] w-[9px] text-[6px] leading-[6px]"
          >
            x
          </button>
        </div>
        <div className="p-3">
          <p className="mb-2 font-sans text-[12px]">
            Are you still there? Session #{round} must be re-verified.
          </p>
          <TrollProgress label="Verifying humanity..." speed={3} />
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              disabled={!ready}
              onClick={() => setOpen(false)}
              className="bevel-out px-3 py-[3px] font-sans text-[11px] disabled:text-muted-foreground active:bevel-in"
            >
              {ready ? "Yes, I'm here" : "Please wait..."}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
