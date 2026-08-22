import { useEffect, useRef, useState, type ReactNode } from "react";

interface XpWindowProps {
  title: string;
  children: ReactNode;
  x: number;
  y: number;
  width?: number;
  zIndex?: number;
  icon?: string;
  /** Called by the deceptive close buttons — usually spawns MORE popups. */
  onFakeClose?: () => void;
  onFocus?: () => void;
  /** tiny + misaligned close button */
  troll?: boolean;
  shake?: boolean;
}

export function XpWindow({
  title,
  children,
  x,
  y,
  width = 380,
  zIndex = 10,
  icon = "🗔",
  onFakeClose,
  onFocus,
  troll = false,
  shake = false,
}: XpWindowProps) {
  const [pos, setPos] = useState({ x, y });
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!drag.current) return;
      setPos({ x: e.clientX - drag.current.dx, y: e.clientY - drag.current.dy });
    };
    const up = () => {
      drag.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div
      className={`absolute bevel-out shadow-[4px_4px_0_0_var(--color-xp-shadow)] ${
        shake ? "animate-xp-shake" : ""
      }`}
      style={{ left: pos.x, top: pos.y, width, zIndex }}
      onPointerDown={onFocus}
    >
      <div
        className="title-gradient flex cursor-move items-center gap-1.5 px-1 py-0.5 select-none"
        onPointerDown={(e) => {
          drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
        }}
      >
        <span className="pixelated text-[11px]">{icon}</span>
        <span className="flex-1 truncate font-sans text-[11px] font-bold text-xp-title-text drop-shadow-[1px_1px_0_var(--color-xp-title-2)]">
          {title}
        </span>
        <div className="flex items-center gap-[2px]">
          <button
            type="button"
            aria-label="Minimize"
            onClick={onFakeClose}
            className="bevel-out h-[15px] w-[15px] text-[9px] leading-none text-foreground"
          >
            _
          </button>
          <button
            type="button"
            aria-label="Close"
            onClick={onFakeClose}
            className={
              troll
                ? "bevel-out relative -top-[6px] left-[7px] h-[7px] w-[7px] text-[5px] leading-[5px] text-foreground"
                : "bevel-out h-[15px] w-[15px] bg-xp-red text-[9px] leading-none text-xp-title-text"
            }
          >
            x
          </button>
        </div>
      </div>
      <div className="border-2 border-xp-face bg-xp-face p-2 text-[12px] text-foreground">
        {children}
      </div>
    </div>
  );
}

export function XpButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`bevel-out min-w-[72px] px-3 py-[3px] font-sans text-[11px] text-foreground active:bevel-in ${className}`}
    >
      {children}
    </button>
  );
}
