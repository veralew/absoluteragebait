import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import bliss from "@/assets/bliss.jpg";
import { EnterGate } from "@/components/xp/EnterGate";
import { XpWindow, XpButton } from "@/components/xp/XpWindow";
import { TrollProgress } from "@/components/xp/TrollProgress";
import { Notepad } from "@/components/xp/Notepad";
import { EndlessCaptcha } from "@/components/xp/EndlessCaptcha";
import { StillThere } from "@/components/xp/StillThere";
import { SystemAlerts } from "@/components/xp/SystemAlerts";
import { TrollCalculator } from "@/components/xp/TrollCalculator";
import { TrollPaint } from "@/components/xp/TrollPaint";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TROLL95 — The Worst Website Ever Made On Purpose" },
      {
        name: "description",
        content:
          "A hostile Windows-era desktop simulator: fleeing buttons, backwards loading bars, endless CAPTCHAs, inverted scrolling and popups that multiply.",
      },
      { property: "og:title", content: "TROLL95 — The Worst Website Ever Made On Purpose" },
      {
        property: "og:description",
        content:
          "Fleeing enter buttons, popups that multiply, inverted scroll wheel and a notepad with a typing speed limit. Enter at your own risk.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Desktop,
});

type WinKind = "readme" | "notepad" | "captcha" | "download" | "popup" | "docs" | "calculator" | "paint";

interface Win {
  id: number;
  kind: WinKind;
  title: string;
  x: number;
  y: number;
  z: number;
  variant?: number | undefined;
}

const POPUPS = [
  { title: "CONGRATULATIONS!!!1", body: "You are the 1,000,000th visitor. Your prize is this window." },
  { title: "Hot singles in System32", body: "Click here. Nothing happens. Click again." },
  { title: "Your PC is 200% infected", body: "Detected: 14 viruses, 3 goblins, 1 unresolved childhood memory." },
  { title: "FREE iPod NANO", body: "Offer expired in 2006. You may still enter your details." },
  { title: "Windows Genuine Disadvantage", body: "This copy of reality may not be genuine." },
];

let ID = 100;

function Desktop() {
  const [entered, setEntered] = useState(false);
  const [wins, setWins] = useState<Win[]>([]);
  const [top, setTop] = useState(20);
  const [start, setStart] = useState(false);
  const [clock, setClock] = useState("");

  const spawn = useCallback(
    (kind: WinKind, title: string, opts?: { variant?: number }) => {
      setTop((z) => z + 1);
      setWins((w) => [
        ...w,
        {
          id: ID++,
          kind,
          title,
          x: Math.max(8, Math.random() * (window.innerWidth - 420)),
          y: Math.max(8, Math.random() * Math.max(120, window.innerHeight - 420)),
          z: top + 1,
          variant: opts?.variant,
        },
      ]);
    },
    [top],
  );

  const spawnPopups = useCallback(
    (n = 2) => {
      for (let i = 0; i < n; i++) {
        const v = Math.floor(Math.random() * POPUPS.length);
        setTimeout(() => spawn("popup", POPUPS[v]!.title, { variant: v }), i * 160);
      }
    },
    [spawn],
  );

  useEffect(() => {
    if (!entered) return;
    setWins([
      { id: ID++, kind: "readme", title: "README.txt - Notepad", x: 60, y: 60, z: 11 },
      { id: ID++, kind: "notepad", title: "Untitled - Notepad", x: 480, y: 130, z: 12 },
    ]);
    const t = setTimeout(() => spawnPopups(1), 3000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered]);

  // Clock
  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Inverted scroll wheel on every scrollable surface
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.(
        "[data-scroll]",
      ) as HTMLElement | null;
      e.preventDefault();
      if (!target) return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      target.scrollTop -= dy;
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  if (!entered) return <EnterGate onEnter={() => setEntered(true)} />;

  return (
    <main
      className="relative h-screen w-screen overflow-hidden"
      style={{ backgroundImage: `url(${bliss})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <h1 className="sr-only">TROLL95 — a deliberately hostile Windows desktop</h1>

      {/* Desktop icons */}
      <ul className="absolute left-2 top-2 flex w-[92px] flex-col gap-4">
        {[
          { icon: "📄", label: "README.txt", kind: "readme" as WinKind, title: "README.txt - Notepad" },
          { icon: "📁", label: "My Documents", kind: "docs" as WinKind, title: "My Documents" },
          { icon: "🚦", label: "verify.exe", kind: "captcha" as WinKind, title: "Are you a robot?" },
          { icon: "💾", label: "free_ram.exe", kind: "download" as WinKind, title: "Downloading RAM..." },
          { icon: "📝", label: "Notepad", kind: "notepad" as WinKind, title: "Untitled - Notepad" },
          { icon: "🧮", label: "Calculator", kind: "calculator" as WinKind, title: "Calculator" },
          { icon: "🎨", label: "MS Paint", kind: "paint" as WinKind, title: "MS Paint" },
        ].map((it) => (
          <li key={it.label}>
            <button
              type="button"
              onDoubleClick={() => spawn(it.kind, it.title)}
              onClick={() => spawn(it.kind, it.title)}
              className="flex w-full flex-col items-center gap-1 p-1 hover:bg-xp-select/50"
            >
              <span className="pixelated text-[28px] drop-shadow-[2px_2px_0_var(--color-xp-shadow)]">
                {it.icon}
              </span>
              <span className="font-sans text-[11px] text-xp-title-text drop-shadow-[1px_1px_1px_var(--color-xp-shadow)]">
                {it.label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* Windows */}
      {wins.map((w) => (
        <XpWindow
          key={w.id}
          title={w.title}
          x={w.x}
          y={w.y}
          zIndex={w.z}
          troll={w.kind === "popup"}
          shake={w.kind === "popup"}
          width={w.kind === "captcha" ? 300 : w.kind === "popup" ? 300 : w.kind === "paint" ? 600 : 380}
          onFocus={() => {
            setTop((z) => z + 1);
            setWins((all) => all.map((x) => (x.id === w.id ? { ...x, z: top + 1 } : x)));
          }}
          onFakeClose={() => spawnPopups(2)}
        >
          <WindowBody kind={w.kind} variant={w.variant} onMore={() => spawnPopups(2)} />
        </XpWindow>
      ))}

      <SystemAlerts active={entered} />
      <StillThere active={entered} />

      {/* Start menu */}
      {start && (
        <div className="bevel-out absolute bottom-[34px] left-0 z-[7000] w-[220px]">
          <div className="title-gradient px-2 py-2 font-pixel text-[10px] text-xp-title-text">
            troll_user
          </div>
          <ul className="p-1 font-sans text-[12px]">
            {[
              ["Endless CAPTCHA", "captcha", "Are you a robot?"],
              ["Download more RAM", "download", "Downloading RAM..."],
              ["My Documents", "docs", "My Documents"],
              ["Notepad", "notepad", "Untitled - Notepad"],
              ["Calculator", "calculator", "Calculator"],
              ["MS Paint", "paint", "MS Paint"],
            ].map(([label, kind, title]) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => {
                    spawn(kind as WinKind, title as string);
                    setStart(false);
                  }}
                  className="w-full px-2 py-1 text-left hover:bg-xp-select hover:text-xp-title-text"
                >
                  {label}
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => spawnPopups(4)}
                className="w-full px-2 py-1 text-left text-xp-red hover:bg-xp-select hover:text-xp-title-text"
              >
                Shut Down...
              </button>
            </li>
          </ul>
        </div>
      )}

      {/* Taskbar */}
      <div className="absolute bottom-0 left-0 right-0 z-[7500] flex h-[34px] items-center gap-1 border-t-2 border-t-xp-light bg-xp-taskbar px-1">
        <button
          type="button"
          onClick={() => setStart((s) => !s)}
          className="bevel-out h-[26px] bg-xp-start px-3 font-pixel text-[10px] text-xp-title-text active:bevel-in"
        >
          start
        </button>
        <div className="flex flex-1 gap-1 overflow-hidden">
          {wins.slice(-6).map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setTop((z) => z + 1);
                setWins((all) => all.map((x) => (x.id === w.id ? { ...x, z: top + 1 } : x)));
              }}
              className="bevel-out h-[24px] max-w-[150px] truncate px-2 font-sans text-[10px]"
            >
              {w.title}
            </button>
          ))}
        </div>
        <div className="bevel-in h-[24px] shrink-0 px-2 font-sans text-[11px] leading-[20px]">
          <span className="animate-xp-blink">🔔</span> {clock}
        </div>
      </div>
    </main>
  );
}

function WindowBody({
  kind,
  variant,
  onMore,
}: {
  kind: WinKind;
  variant?: number | undefined;
  onMore: () => void;
}) {
  if (kind === "calculator") return <TrollCalculator />;
  if (kind === "paint") return <TrollPaint />;
  if (kind === "notepad") return <Notepad />;
  if (kind === "captcha") return <EndlessCaptcha />;
  if (kind === "download")
    return (
      <div>
        <TrollProgress label="Downloading RAM (16 GB)..." />
        <div className="mt-3 flex justify-end gap-2">
          <XpButton onClick={onMore}>Cancel</XpButton>
        </div>
      </div>
    );
  if (kind === "popup") {
    const p = POPUPS[variant ?? 0]!;
    return (
      <div>
        <div className="flex gap-2">
          <span className="pixelated text-[26px]">🎉</span>
          <p className="font-sans text-[12px] leading-tight">{p.body}</p>
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <XpButton onClick={onMore}>OK</XpButton>
          <XpButton onClick={onMore}>No thanks</XpButton>
        </div>
      </div>
    );
  }
  if (kind === "docs")
    return (
      <div data-scroll className="h-[170px] overflow-y-auto bevel-in p-2">
        <p className="mb-2 font-terminal text-[16px]">
          scroll to browse (the wheel is inverted, that is a feature)
        </p>
        <ul className="font-sans text-[11px] leading-6">
          {Array.from({ length: 40 }).map((_, i) => (
            <li key={i}>📄 totally_not_a_virus_{String(i).padStart(3, "0")}.exe</li>
          ))}
        </ul>
      </div>
    );

  return (
    <div data-scroll className="h-[190px] overflow-y-auto bevel-in p-2 font-terminal text-[17px] leading-snug">
      <p className="mb-2 font-pixel text-[10px]">TROLL95 READ ME</p>
      <p>Welcome to the best desktop on the internet.</p>
      <p className="mt-2">
        Powered by cutting-edge innovation, TROLL95 redefines modern computing with a seamless,
        intuitive interface engineered for peak reliability and effortless productivity. Every pixel
        has been thoughtfully optimized to anticipate your needs, streamline your workflow, and
        deliver a deeply rewarding user experience.
      </p>
      <p className="mt-2">Thank you for choosing excellence. Please enjoy your stay.</p>
      <p className="mt-2">Known "features":</p>
      <ul className="mt-1 list-disc pl-5">
        <li>The scroll wheel is inverted. Yes, on purpose.</li>
        <li>Close buttons are tiny, crooked, and spawn two more windows.</li>
        <li>Loading bars occasionally lose progress. Sometimes at 97%.</li>
        <li>Typing faster than one key per 3 seconds is a punishable offense.</li>
        <li>The CAPTCHA cannot be completed. Do not email us about it.</li>
        <li>Every 20 seconds we ask if you are still there. You are. Sadly.</li>
      </ul>
      <p className="mt-2 animate-xp-blink font-pixel text-[9px] text-xp-red">
        best viewed in 800x600
      </p>
      <div className="mt-3 overflow-hidden whitespace-nowrap">
        <span className="inline-block animate-xp-marquee font-pixel text-[9px]">
          *** you have been trolled *** thanks for scrolling the wrong way ***
        </span>
      </div>
    </div>
  );
}
