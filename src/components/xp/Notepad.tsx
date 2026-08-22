import { useRef, useState } from "react";

const MIN_DELAY = 3000;

/** Notepad with a strictly enforced 3-second-per-keystroke speed limit. */
export function Notepad() {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const last = useRef(0);
  const timer = useRef<number | null>(null);

  const tick = () => {
    if (timer.current) window.clearInterval(timer.current);
    setCooldown(3);
    timer.current = window.setInterval(() => {
      setCooldown((c) => {
        if (c <= 1) {
          if (timer.current) window.clearInterval(timer.current);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  return (
    <div className="w-full">
      <div className="mb-1 flex gap-3 border-b-2 border-b-xp-face-dark pb-1 font-sans text-[11px]">
        <span className="underline">File</span>
        <span className="underline">Edit</span>
        <span className="underline">Format</span>
        <span className="text-muted-foreground line-through">Help</span>
      </div>
      <textarea
        value={text}
        spellCheck={false}
        onChange={(e) => {
          const next = e.target.value;
          const now = Date.now();
          if (next.length > text.length && now - last.current < MIN_DELAY) {
            setError("Typing speed exceeded. Please wait 3 seconds between keystrokes.");
            tick();
            return;
          }
          last.current = now;
          setError(null);
          tick();
          setText(next);
        }}
        placeholder="Type your manifesto here. Slowly."
        className="bevel-in h-[130px] w-full resize-none p-1 font-terminal text-[17px] leading-tight text-foreground outline-none"
      />
      <div className="mt-1 flex items-center justify-between font-sans text-[10px]">
        <span className={error ? "text-xp-red" : "text-muted-foreground"}>
          {error ?? `Characters: ${text.length}`}
        </span>
        <span className="text-muted-foreground">
          {cooldown > 0 ? `cooldown ${cooldown}s` : "ready"}
        </span>
      </div>
    </div>
  );
}
