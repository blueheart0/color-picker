import {
  type ColorFormat,
  type ColorSnapshot,
  clamp,
  getContrastColor,
  type Hsva,
  isSameColor,
  pointToSV,
  type Rgba,
  stepSVFromKey,
} from "@blueheart0/color-picker-core";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";

const COMMIT_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
const FORMAT_ORDER: readonly ColorFormat[] = ["hex", "rgb", "hsl"];

export function CheckIcon({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function PipetteIcon() {
  return (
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
  );
}

export interface ColorAreaProps {
  hsva: Hsva;
  hex: string;
  disabled?: boolean;
  onChange: (s: number, v: number) => void;
  onCommit?: () => void;
  className?: string;
}

export function ColorArea({ hsva, hex, disabled = false, onChange, onCommit, className }: ColorAreaProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const pure = `hsl(${hsva.h} 100% 50%)`;

  const moveTo = (e: React.PointerEvent) => {
    const el = areaRef.current;
    if (!el) return;
    const { s, v } = pointToSV(e.clientX, e.clientY, el.getBoundingClientRect());
    onChange(s, v);
  };

  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    onCommit?.();
  };

  return (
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
      className={cn("cp-area", className)}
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
        onChange(next.s, next.v);
        onCommit?.();
      }}
    >
      <span
        data-slot="sv-thumb"
        className="cp-sv-thumb"
        style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: hex }}
      />
    </div>
  );
}

export interface HueSliderProps {
  hue: number;
  disabled?: boolean;
  onChange: (hue: number) => void;
  onCommit?: () => void;
  className?: string;
}

export function HueSlider({ hue, disabled = false, onChange, onCommit, className }: HueSliderProps) {
  const pure = `hsl(${hue} 100% 50%)`;
  return (
    <input
      type="range"
      data-slot="hue-slider"
      aria-label="Hue"
      min={0}
      max={360}
      disabled={disabled}
      value={Math.round(hue)}
      className={cn("cp-range cp-range-hue", className)}
      style={{ "--cp-thumb-color": pure } as React.CSSProperties}
      onChange={(e) => onChange(Number(e.target.value))}
      onPointerUp={() => onCommit?.()}
      onKeyUp={(e) => {
        if (COMMIT_KEYS.has(e.key)) onCommit?.();
      }}
    />
  );
}

export interface AlphaSliderProps {
  alpha: number;
  rgba: Rgba;
  rgbString: string;
  disabled?: boolean;
  onChange: (alpha: number) => void;
  onCommit?: () => void;
  className?: string;
}

export function AlphaSlider({
  alpha,
  rgba,
  rgbString,
  disabled = false,
  onChange,
  onCommit,
  className,
}: AlphaSliderProps) {
  return (
    <input
      type="range"
      data-slot="alpha-slider"
      aria-label="Alpha"
      min={0}
      max={100}
      disabled={disabled}
      value={Math.round(alpha * 100)}
      className={cn("cp-range cp-range-alpha", className)}
      style={
        {
          "--cp-alpha-gradient": `linear-gradient(to right,transparent,rgb(${rgba.r} ${rgba.g} ${rgba.b}))`,
          "--cp-thumb-color": rgbString,
        } as React.CSSProperties
      }
      onChange={(e) => onChange(Number(e.target.value) / 100)}
      onPointerUp={() => onCommit?.()}
      onKeyUp={(e) => {
        if (COMMIT_KEYS.has(e.key)) onCommit?.();
      }}
    />
  );
}

export interface ColorSwatchProps {
  color: string;
  circle?: boolean;
  className?: string;
}

export function ColorSwatch({ color, circle = false, className }: ColorSwatchProps) {
  return (
    <span data-slot="swatch" className={cn("cp-swatch", circle && "cp-swatch-circle", className)}>
      <span className="cp-swatch-fill" style={{ background: color }} />
    </span>
  );
}

export interface SwatchGridProps {
  colors: readonly string[];
  value?: string;
  columns?: number;
  variant?: "square" | "circle";
  disabled?: boolean;
  onSelect: (color: string) => void;
  className?: string;
}

export function SwatchGrid({
  colors,
  value = "",
  columns,
  variant = "square",
  disabled = false,
  onSelect,
  className,
}: SwatchGridProps) {
  const cols = columns ?? (variant === "circle" ? 7 : 12);
  return (
    <div
      data-slot="swatch-grid"
      data-variant={variant}
      className={cn("cp-swatch-grid", className)}
      style={{ "--cp-cols": String(cols) } as React.CSSProperties}
    >
      {colors.map((c) => {
        const active = isSameColor(c, value);
        return (
          <button
            key={c}
            type="button"
            data-slot="swatch-item"
            data-active={active ? "true" : undefined}
            aria-label={`Select color ${c}`}
            aria-pressed={active}
            title={c}
            disabled={disabled}
            className={variant === "circle" ? "cp-circle-swatch" : "cp-grid-swatch"}
            style={{ background: c }}
            onClick={() => onSelect(c)}
          >
            {active && <CheckIcon color={getContrastColor(c)} />}
          </button>
        );
      })}
    </div>
  );
}

export interface ColorFormatInputProps {
  snapshot: ColorSnapshot;
  format?: ColorFormat;
  defaultFormat?: ColorFormat;
  onFormatChange?: (format: ColorFormat) => void;
  allowFormatToggle?: boolean;
  enableAlpha?: boolean;
  disabled?: boolean;
  onColorString: (input: string) => boolean;
  onRgbChange: (r: number, g: number, b: number) => void;
  onHslChange: (h: number, sPercent: number, lPercent: number) => void;
  onAlphaChange: (alpha: number) => void;
  onCommit?: () => void;
  className?: string;
}

export function ColorFormatInput({
  snapshot,
  format: controlledFormat,
  defaultFormat = "hex",
  onFormatChange,
  allowFormatToggle = true,
  enableAlpha = false,
  disabled = false,
  onColorString,
  onRgbChange,
  onHslChange,
  onAlphaChange,
  onCommit,
  className,
}: ColorFormatInputProps) {
  const [innerFormat, setInnerFormat] = useState<ColorFormat>(defaultFormat);
  const format = controlledFormat ?? innerFormat;
  const formattedHex = enableAlpha ? snapshot.hexa : snapshot.hex;
  const [hexInput, setHexInput] = useState(formattedHex);
  const hexFocused = useRef(false);

  useEffect(() => {
    if (!hexFocused.current) setHexInput(formattedHex);
  }, [formattedHex]);

  const cycleFormat = () => {
    const idx = FORMAT_ORDER.indexOf(format);
    const next = FORMAT_ORDER[(idx + 1) % FORMAT_ORDER.length];
    if (controlledFormat === undefined) setInnerFormat(next);
    onFormatChange?.(next);
  };

  const { rgba, hsla, hsva } = snapshot;

  return (
    <div data-slot="format-bar" data-format={format} className={cn("cp-format-bar", className)}>
      <div className="cp-format-fields">
        {format === "hex" && (
          <label className="cp-format-hex-wrap">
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
                onColorString(e.target.value);
              }}
              onBlur={() => {
                hexFocused.current = false;
                setHexInput(formattedHex);
                onCommit?.();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  hexFocused.current = false;
                  setHexInput(formattedHex);
                  onCommit?.();
                }
              }}
            />
            <span>hex</span>
          </label>
        )}

        {format === "rgb" && (
          <div data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} className="cp-channels">
            {(["r", "g", "b"] as const).map((ch) => (
              <label key={ch} className="cp-channel">
                <input
                  type="number"
                  data-slot={`channel-${ch}`}
                  aria-label={ch === "r" ? "Red" : ch === "g" ? "Green" : "Blue"}
                  min={0}
                  max={255}
                  disabled={disabled}
                  value={rgba[ch]}
                  className="cp-number-input"
                  onChange={(e) => {
                    if (e.target.value.trim() === "") return;
                    const parsed = Number(e.target.value);
                    if (!Number.isFinite(parsed)) return;
                    const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: parsed };
                    onRgbChange(n.r, n.g, n.b);
                  }}
                  onBlur={() => onCommit?.()}
                />
                <span>{ch}</span>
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
                    if (e.target.value.trim() === "") return;
                    const parsed = Number(e.target.value);
                    if (!Number.isFinite(parsed)) return;
                    onAlphaChange(clamp(parsed, 0, 100) / 100);
                  }}
                  onBlur={() => onCommit?.()}
                />
                <span>a%</span>
              </label>
            )}
          </div>
        )}

        {format === "hsl" && (
          <div data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} className="cp-channels">
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-h"
                aria-label="Hue"
                min={0}
                max={360}
                disabled={disabled}
                value={Math.round(hsla.h)}
                className="cp-number-input"
                onChange={(e) => {
                  if (e.target.value.trim() === "") return;
                  const parsed = Number(e.target.value);
                  if (!Number.isFinite(parsed)) return;
                  onHslChange(parsed, hsla.s * 100, hsla.l * 100);
                }}
                onBlur={() => onCommit?.()}
              />
              <span>h</span>
            </label>
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-s"
                aria-label="Saturation percentage"
                min={0}
                max={100}
                disabled={disabled}
                value={Math.round(hsla.s * 100)}
                className="cp-number-input"
                onChange={(e) => {
                  if (e.target.value.trim() === "") return;
                  const parsed = Number(e.target.value);
                  if (!Number.isFinite(parsed)) return;
                  onHslChange(hsla.h, parsed, hsla.l * 100);
                }}
                onBlur={() => onCommit?.()}
              />
              <span>s%</span>
            </label>
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-l"
                aria-label="Lightness percentage"
                min={0}
                max={100}
                disabled={disabled}
                value={Math.round(hsla.l * 100)}
                className="cp-number-input"
                onChange={(e) => {
                  if (e.target.value.trim() === "") return;
                  const parsed = Number(e.target.value);
                  if (!Number.isFinite(parsed)) return;
                  onHslChange(hsla.h, hsla.s * 100, parsed);
                }}
                onBlur={() => onCommit?.()}
              />
              <span>l%</span>
            </label>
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
                    if (e.target.value.trim() === "") return;
                    const parsed = Number(e.target.value);
                    if (!Number.isFinite(parsed)) return;
                    onAlphaChange(clamp(parsed, 0, 100) / 100);
                  }}
                  onBlur={() => onCommit?.()}
                />
                <span>a%</span>
              </label>
            )}
          </div>
        )}
      </div>

      {allowFormatToggle && (
        <button
          type="button"
          data-slot="format-toggle"
          aria-label="Switch color format"
          title="Switch color format (HEX / RGB / HSL)"
          disabled={disabled}
          className="cp-format-toggle"
          onClick={cycleFormat}
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m7 15 5 5 5-5" />
            <path d="m7 9 5-5 5 5" />
          </svg>
        </button>
      )}
    </div>
  );
}
