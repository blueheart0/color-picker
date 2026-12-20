import {
  ColorController,
  type ColorPickerTheme,
  type ColorSnapshot,
  clamp,
  isEyeDropperSupported,
  pickWithEyeDropper,
  pointToSV,
  pushRecentColor,
  stepSVFromKey,
} from "@blueheart0/color-picker-core";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "./cn";

export type { ColorPickerTheme };

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  /** Called with `#RRGGBB` (or `#RRGGBBAA` when alpha < 1 and enableAlpha). */
  onChange?: (hex: string) => void;
  enableAlpha?: boolean;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  recentColors?: string[];
  onRecentColorsChange?: (colors: string[]) => void;
  className?: string;
}

const CHANNEL_LABELS = { r: "Red", g: "Green", b: "Blue" } as const;
const CHANNELS = ["r", "g", "b"] as const;
const COMMIT_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);

export function ColorPicker({
  value,
  defaultValue = "#FF0000",
  onChange,
  enableAlpha = false,
  disabled = false,
  theme = "neutral",
  recentColors = [],
  onRecentColorsChange,
  className,
}: ColorPickerProps) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: the initial color is read once; later changes go through `value`
  const controller = useMemo(() => new ColorController(value ?? defaultValue), []);
  const [snap, setSnap] = useState<ColorSnapshot>(controller.snapshot);
  const [hexInput, setHexInput] = useState(() => (enableAlpha ? controller.snapshot.hexa : controller.snapshot.hex));
  const [eyeDropper, setEyeDropper] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const hexFocused = useRef(false);
  const emitted = useRef(enableAlpha ? controller.snapshot.hexa : controller.snapshot.hex);

  const out = (s: ColorSnapshot) => (enableAlpha ? s.hexa : s.hex);

  useEffect(() => {
    setEyeDropper(isEyeDropperSupported());
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `out` only depends on enableAlpha, which is listed
  useEffect(
    () =>
      controller.subscribe((s) => {
        setSnap(s);
        if (!hexFocused.current) setHexInput(out(s));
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
    const el = areaRef.current;
    if (!el) return;
    const { s, v } = pointToSV(e.clientX, e.clientY, el.getBoundingClientRect());
    controller.setSV(s, v);
    emit();
  };

  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    commit();
  };

  const { hsva, rgba } = snap;
  const pure = `hsl(${hsva.h} 100% 50%)`;

  return (
    <div
      data-slot="color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      className={cn("cp-root", className)}
    >
      <div
        ref={areaRef}
        data-slot="area"
        role="slider"
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsva.v * 100)}
        aria-valuetext={`saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        className="cp-area"
        style={{ backgroundImage: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,${pure})` }}
        onPointerDown={(e) => {
          if (disabled) return;
          dragging.current = true;
          if (typeof e.currentTarget.setPointerCapture === "function") {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Synthetic or unsupported pointer capture.
            }
          }
          moveTo(e);
        }}
        onPointerMove={(e) => {
          if (dragging.current && !disabled) moveTo(e);
        }}
        onPointerUp={endDrag}
        onPointerCancel={() => {
          dragging.current = false;
        }}
        onLostPointerCapture={() => {
          dragging.current = false;
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          const next = stepSVFromKey(e.key, hsva, e.shiftKey);
          if (!next) return;
          e.preventDefault();
          controller.setSV(next.s, next.v);
          commit();
        }}
      >
        <span
          data-slot="sv-thumb"
          className="cp-sv-thumb"
          style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: snap.hex }}
        />
      </div>

      <input
        type="range"
        data-slot="hue-slider"
        aria-label="Hue"
        min={0}
        max={360}
        disabled={disabled}
        value={Math.round(hsva.h)}
        className="cp-range cp-range-hue"
        style={{ "--cp-thumb-color": pure } as React.CSSProperties}
        onChange={(e) => {
          controller.setHue(Number(e.target.value));
          emit();
        }}
        onPointerUp={commit}
        onKeyUp={(e) => {
          if (COMMIT_KEYS.has(e.key)) commit();
        }}
      />

      {enableAlpha && (
        <input
          type="range"
          data-slot="alpha-slider"
          aria-label="Alpha"
          min={0}
          max={100}
          disabled={disabled}
          value={Math.round(hsva.a * 100)}
          className="cp-range cp-range-alpha"
          style={
            {
              "--cp-alpha-gradient": `linear-gradient(to right,transparent,rgb(${rgba.r} ${rgba.g} ${rgba.b}))`,
              "--cp-thumb-color": snap.rgbString,
            } as React.CSSProperties
          }
          onChange={(e) => {
            controller.setAlpha(Number(e.target.value) / 100);
            emit();
          }}
          onPointerUp={commit}
          onKeyUp={(e) => {
            if (COMMIT_KEYS.has(e.key)) commit();
          }}
        />
      )}

      <div data-slot="hex-row" className="cp-row">
        {eyeDropper && (
          <button
            type="button"
            data-slot="eyedropper"
            aria-label="Pick color from screen"
            disabled={disabled}
            className="cp-icon-btn"
            onClick={async () => {
              const picked = await pickWithEyeDropper();
              if (picked && controller.setColor(picked)) commit();
            }}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m2 22 1-1h3l9-9" />
              <path d="M3 21v-3l9-9" />
              <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
            </svg>
          </button>
        )}
        <span data-slot="swatch" className="cp-swatch">
          <span className="cp-swatch-fill" style={{ background: snap.rgbString }} />
        </span>
        <input
          data-slot="hex-input"
          aria-label="Hex"
          value={hexInput}
          disabled={disabled}
          spellCheck={false}
          className="cp-hex-input"
          onFocus={() => {
            hexFocused.current = true;
          }}
          onChange={(e) => {
            setHexInput(e.target.value);
            if (controller.setColor(e.target.value)) emit();
          }}
          onBlur={() => {
            hexFocused.current = false;
            setHexInput(out(controller.snapshot));
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              hexFocused.current = false;
              setHexInput(out(controller.snapshot));
              commit();
            }
          }}
        />
      </div>

      <div data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} className="cp-channels">
        {CHANNELS.map((ch) => (
          <label key={ch} className="cp-channel">
            <input
              type="number"
              data-slot={`channel-${ch}`}
              aria-label={CHANNEL_LABELS[ch]}
              min={0}
              max={255}
              disabled={disabled}
              value={rgba[ch]}
              className="cp-number-input"
              onChange={(e) => {
                const raw = e.target.value;
                if (raw.trim() === "") return;
                const parsed = Number(raw);
                if (!Number.isFinite(parsed)) return;
                const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: parsed };
                controller.setRgb(n.r, n.g, n.b);
                emit();
              }}
              onBlur={commit}
            />
            {ch}
          </label>
        ))}
        {enableAlpha && (
          <label className="cp-channel">
            <input
              type="number"
              data-slot="channel-a"
              aria-label="Alpha percentage"
              min={0}
              max={100}
              disabled={disabled}
              value={Math.round(hsva.a * 100)}
              className="cp-number-input"
              onChange={(e) => {
                const raw = e.target.value;
                if (raw.trim() === "") return;
                const parsed = Number(raw);
                if (!Number.isFinite(parsed)) return;
                controller.setAlpha(clamp(parsed, 0, 100) / 100);
                emit();
              }}
              onBlur={commit}
            />
            a%
          </label>
        )}
      </div>

      {recentColors.length > 0 && (
        <div data-slot="recent" className="cp-recent">
          {recentColors.map((c) => (
            <button
              key={c}
              type="button"
              data-slot="recent-swatch"
              title={c}
              disabled={disabled}
              aria-label={`Use recent color ${c}`}
              className="cp-recent-btn"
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
