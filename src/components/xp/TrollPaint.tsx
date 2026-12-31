import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type PaintColor = "black" | "blue" | "red" | "green" | "eraser";
type Point = { x: number; y: number };

const PALETTE: { key: PaintColor; label: string; swatch: string }[] = [
  { key: "black", label: "black", swatch: "bg-xp-paint-black" },
  { key: "blue", label: "blue", swatch: "bg-xp-paint-blue" },
  { key: "red", label: "red", swatch: "bg-xp-paint-red" },
  { key: "green", label: "green", swatch: "bg-xp-paint-green" },
  { key: "eraser", label: "eraser", swatch: "bg-xp-light" },
];

const COLOR_VARIABLES: Record<PaintColor, string> = {
  black: "--xp-paint-black",
  blue: "--xp-paint-blue",
  red: "--xp-paint-red",
  green: "--xp-paint-green",
  eraser: "--xp-light",
};

function resolveColor(color: PaintColor): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(COLOR_VARIABLES[color]).trim();
  return value || (color === "eraser" ? "white" : "black");
}

/** MS Paint, with a palette that lies and strokes that sometimes go backwards. */
export function TrollPaint() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPoint = useRef<Point | null>(null);
  const strokeStart = useRef<Point | null>(null);
  const opposite = useRef(false);
  const colorRef = useRef<PaintColor>("black");
  const [color, setColor] = useState<PaintColor>("black");
  const [notice, setNotice] = useState("Choose a color. The palette may choose another.");

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.fillStyle = resolveColor("eraser");
    context.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const pointFromEvent = (event: ReactPointerEvent<HTMLCanvasElement>): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const drawSegment = (point: Point) => {
    const canvas = canvasRef.current;
    const previous = lastPoint.current;
    const origin = strokeStart.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !previous || !origin || !context) return;

    const transform = (value: Point): Point => {
      if (!opposite.current) return value;
      return {
        x: origin.x - (value.x - origin.x),
        y: origin.y - (value.y - origin.y),
      };
    };
    const from = transform(previous);
    const to = transform(point);

    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.strokeStyle = resolveColor(colorRef.current);
    context.lineWidth = 5;
    context.lineCap = "round";
    context.lineJoin = "round";

    // A stroke can change color mid-line without changing the selected swatch.
    if (Math.random() < 0.12) {
      const glitch = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      if (glitch) context.strokeStyle = resolveColor(glitch.key);
    }
    context.stroke();
  };

  const startDrawing = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const point = pointFromEvent(event);
    if (!point) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    lastPoint.current = point;
    strokeStart.current = point;
    opposite.current = Math.random() < 0.22;
    setNotice(opposite.current ? "Direction error: this stroke is mirrored." : "Drawing... probably.");
    drawSegment({ x: point.x + 0.01, y: point.y + 0.01 });
  };

  const continueDrawing = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const point = pointFromEvent(event);
    if (!point) return;
    event.preventDefault();
    if (Math.random() < 0.07) {
      lastPoint.current = point;
      setNotice("A segment was lost. Please enjoy the negative space.");
      return;
    }
    drawSegment(point);
    lastPoint.current = point;
  };

  const stopDrawing = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    drawing.current = false;
    lastPoint.current = null;
    strokeStart.current = null;
    opposite.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const chooseColor = (requested: PaintColor) => {
    const alternatives = PALETTE.filter((item) => item.key !== requested);
    const randomChoice = alternatives[Math.floor(Math.random() * alternatives.length)];
    const actual = Math.random() < 0.42 && randomChoice ? randomChoice.key : requested;
    colorRef.current = actual;
    setColor(actual);
    setNotice(
      actual === requested
        ? `${requested} selected. No trick this time.`
        : `Palette glitch: ${requested} became ${actual}.`,
    );
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.fillStyle = resolveColor("eraser");
    context.fillRect(0, 0, canvas.width, canvas.height);
    setNotice("Canvas cleared. Your artwork has been optimized away.");
  };

  return (
    <div className="w-full" data-testid="ms-paint">
      <div className="mb-2 flex flex-wrap items-center gap-1" aria-label="Paint colors">
        {PALETTE.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-label={`Use ${item.label}`}
            aria-pressed={color === item.key}
            onClick={() => chooseColor(item.key)}
            className="bevel-out flex items-center gap-1 px-2 py-1 font-sans text-[10px] text-foreground active:bevel-in"
          >
            <span className={`h-3 w-3 border border-xp-shadow ${item.swatch}`} aria-hidden="true" />
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={clearCanvas}
          className="bevel-out ml-auto px-2 py-1 font-sans text-[10px] text-foreground active:bevel-in"
        >
          Clear
        </button>
      </div>
      <div className="bevel-in bg-xp-light p-1">
        <canvas
          ref={canvasRef}
          width={540}
          height={320}
          aria-label="MS Paint drawing canvas"
          onPointerDown={startDrawing}
          onPointerMove={continueDrawing}
          onPointerUp={stopDrawing}
          onPointerCancel={stopDrawing}
          className="block h-auto w-full max-w-full touch-none bg-xp-light"
        />
      </div>
      <p className="mt-2 min-h-[16px] font-sans text-[10px] text-xp-red" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}
