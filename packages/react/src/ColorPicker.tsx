import {
  ColorController,
  type ColorSnapshot,
  isEyeDropperSupported,
  pickWithEyeDropper,
  pointToSV,
  pushRecentColor,
} from "@blueheart0/color-picker-core";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  /** Called with `#RRGGBB` (or `#RRGGBBAA` when alpha < 1 and enableAlpha). */
  onChange?: (hex: string) => void;
  enableAlpha?: boolean;
  recentColors?: string[];
  onRecentColorsChange?: (colors: string[]) => void;
  className?: string;
}

const CHECKER = "repeating-conic-gradient(#d4d4d8 0% 25%, transparent 0% 50%) 50% / 10px 10px";

export function ColorPicker({
  value,
  defaultValue = "#FF0000",
  onChange,
  enableAlpha = false,
  recentColors = [],
  onRecentColorsChange,
  className,
}: ColorPickerProps) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: the initial color is read once; later changes go through `value`
  const controller = useMemo(() => new ColorController(value ?? defaultValue), []);
  const [snap, setSnap] = useState<ColorSnapshot>(controller.snapshot);
  const [hexInput, setHexInput] = useState(snap.hex);
  const areaRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const emitted = useRef(snap.hex);

  const out = (s: ColorSnapshot) => (enableAlpha ? s.hexa : s.hex);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `out` only depends on enableAlpha, which is listed
  useEffect(
    () =>
      controller.subscribe((s) => {
        setSnap(s);
        setHexInput(out(s));
      }),
    [controller, enableAlpha],
  );

  // controlled value → controller
  useEffect(() => {
    if (value !== undefined && value.toUpperCase() !== emitted.current.toUpperCase()) controller.setColor(value);
  }, [value, controller]);

  const emit = () => {
    const next = out(controller.snapshot);
    emitted.current = next;
    onChange?.(next);
  };
  const commit = () => {
    emit();
    onRecentColorsChange?.(pushRecentColor(recentColors, controller.snapshot.hex));
  };

  const moveTo = (e: React.PointerEvent) => {
    const rect = areaRef.current!.getBoundingClientRect();
    const { s, v } = pointToSV(e.clientX, e.clientY, rect);
    controller.setSV(s, v);
    emit();
  };

  const { hsva, rgba } = snap;
  const pure = `hsl(${hsva.h} 100% 50%)`;

  return (
    <div className={cn("w-64 space-y-3 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md", className)}>
      <div
        ref={areaRef}
        role="slider"
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsva.v * 100)}
        aria-valuetext={`saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`}
        tabIndex={0}
        className="relative h-36 w-full cursor-crosshair touch-none rounded-md"
        style={{ backgroundImage: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,${pure})` }}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          moveTo(e);
        }}
        onPointerMove={(e) => dragging.current && moveTo(e)}
        onPointerUp={() => {
          dragging.current = false;
          commit();
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.01;
          const d: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, step],
            ArrowDown: [0, -step],
          };
          if (!d[e.key]) return;
          e.preventDefault();
          controller.setSV(hsva.s + d[e.key][0], hsva.v + d[e.key][1]);
          commit();
        }}
      >
        <span
          className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ring-1 ring-black/30"
          style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: snap.hex }}
        />
      </div>

      <input
        type="range"
        aria-label="Hue"
        min={0}
        max={360}
        value={Math.round(hsva.h)}
        className="cp-range h-3 w-full cursor-pointer appearance-none rounded-full"
        style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
        onChange={(e) => {
          controller.setHue(Number(e.target.value));
          emit();
        }}
        onPointerUp={commit}
      />

      {enableAlpha && (
        <div className="rounded-full" style={{ background: CHECKER }}>
          <input
            type="range"
            aria-label="Alpha"
            min={0}
            max={100}
            value={Math.round(hsva.a * 100)}
            className="cp-range h-3 w-full cursor-pointer appearance-none rounded-full"
            style={{ background: `linear-gradient(to right,transparent,rgb(${rgba.r} ${rgba.g} ${rgba.b}))` }}
            onChange={(e) => {
              controller.setAlpha(Number(e.target.value) / 100);
              emit();
            }}
            onPointerUp={commit}
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        {isEyeDropperSupported() && (
          <button
            type="button"
            aria-label="Pick color from screen"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border bg-background text-sm hover:bg-accent"
            onClick={async () => {
              const picked = await pickWithEyeDropper();
              if (picked && controller.setColor(picked)) commit();
            }}
          >
            ⌖
          </button>
        )}
        <span className="size-8 shrink-0 rounded-md border" style={{ background: `${CHECKER}` }}>
          <span className="block size-full rounded-md" style={{ background: snap.rgbString }} />
        </span>
        <input
          aria-label="Hex"
          value={hexInput}
          spellCheck={false}
          className="h-8 w-full min-w-0 rounded-md border border-input bg-background px-2 font-mono text-sm uppercase"
          onChange={(e) => {
            setHexInput(e.target.value);
            if (controller.setColor(e.target.value)) emit();
          }}
          onBlur={() => setHexInput(out(controller.snapshot))}
          onKeyDown={(e) => e.key === "Enter" && commit()}
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(["r", "g", "b"] as const).map((ch) => (
          <label key={ch} className="text-center text-xs uppercase text-muted-foreground">
            <input
              type="number"
              min={0}
              max={255}
              value={rgba[ch]}
              className="mb-0.5 h-8 w-full rounded-md border border-input bg-background px-1 text-center text-sm text-foreground"
              onChange={(e) => {
                const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: Number(e.target.value) };
                controller.setRgb(n.r, n.g, n.b);
                emit();
              }}
              onBlur={commit}
            />
            {ch}
          </label>
        ))}
      </div>

      {recentColors.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {recentColors.map((c) => (
            <button
              key={c}
              type="button"
              title={c}
              aria-label={`Use recent color ${c}`}
              className="size-5 rounded border"
              style={{ background: c }}
              onClick={() => {
                controller.setColor(c);
                commit();
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
