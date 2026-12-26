import {
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorSnapshot,
  clamp,
  getContrastColor,
  getContrastReport,
  getLabels,
  getLocaleDirection,
  type Hsva,
  isSameColor,
  pointToSV,
  pointToWheelHue,
  type Rgba,
  stepChannelFromKey,
  stepHueFromKey,
  stepSVFromKey,
  toSafeCssColor,
  wheelHueThumbPosition,
} from "@blueheart0/color-picker-core";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";

const COMMIT_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
const FORMAT_ORDER: readonly ColorFormat[] = ["hex", "rgb", "hsl", "oklch"];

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

export function CopyIcon() {
  return (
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
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

export function CloseIcon() {
  return (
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
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export interface ColorAreaProps {
  hsva: Hsva;
  hex: string;
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
  onChange: (s: number, v: number) => void;
  onCommit?: () => void;
  className?: string;
}

export function ColorArea({
  hsva,
  hex,
  disabled = false,
  locale = "en",
  labels,
  onChange,
  onCommit,
  className,
}: ColorAreaProps) {
  const areaRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const pure = `hsl(${hsva.h} 100% 50%)`;
  const t = getLabels(locale, labels);

  const moveTo = (e: React.PointerEvent) => {
    const el = areaRef.current;
    if (!el) return;
    const { s, v } = pointToSV(e.clientX, e.clientY, el.getBoundingClientRect());
    onChange(s, v);
  };

  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    setIsDragging(false);
    onCommit?.();
  };

  return (
    <div
      ref={areaRef}
      data-slot="area"
      data-dragging={isDragging ? "true" : undefined}
      role="slider"
      aria-label={t.colorArea}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(hsva.v * 100)}
      aria-valuetext={`${t.describeColor(hsva)}, ${Math.round(hsva.s * 100)}%, ${Math.round(hsva.v * 100)}%`}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      className={cn("cp-area", className)}
      style={{
        backgroundImage: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,${toSafeCssColor(pure)})`,
      }}
      onPointerDown={(e) => {
        if (disabled) return;
        dragging.current = true;
        setIsDragging(true);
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
        setIsDragging(false);
      }}
      onLostPointerCapture={() => {
        dragging.current = false;
        setIsDragging(false);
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
        style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, backgroundColor: toSafeCssColor(hex) }}
      />
    </div>
  );
}

export interface HueSliderProps {
  hue: number;
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
  onChange: (hue: number) => void;
  onCommit?: () => void;
  className?: string;
}

export function HueSlider({
  hue,
  disabled = false,
  locale = "en",
  labels,
  onChange,
  onCommit,
  className,
}: HueSliderProps) {
  const pure = `hsl(${hue} 100% 50%)`;
  const t = getLabels(locale, labels);
  return (
    <input
      type="range"
      data-slot="hue-slider"
      aria-label={t.hueSlider}
      aria-valuetext={`${Math.round(hue)}°`}
      min={0}
      max={360}
      disabled={disabled}
      value={Math.round(hue)}
      className={cn("cp-range cp-range-hue", className)}
      style={{ "--cp-thumb-color": toSafeCssColor(pure) } as React.CSSProperties}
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
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
  onChange: (alpha: number) => void;
  onCommit?: () => void;
  className?: string;
}

export function AlphaSlider({
  alpha,
  rgba,
  rgbString,
  disabled = false,
  locale = "en",
  labels,
  onChange,
  onCommit,
  className,
}: AlphaSliderProps) {
  const t = getLabels(locale, labels);
  return (
    <input
      type="range"
      data-slot="alpha-slider"
      aria-label={t.alphaSlider}
      aria-valuetext={`${Math.round(alpha * 100)}%`}
      min={0}
      max={100}
      disabled={disabled}
      value={Math.round(alpha * 100)}
      className={cn("cp-range cp-range-alpha", className)}
      style={
        {
          "--cp-alpha-gradient": `linear-gradient(var(--cp-gradient-dir, to right),transparent,rgb(${rgba.r} ${rgba.g} ${rgba.b}))`,
          "--cp-thumb-color": toSafeCssColor(rgbString),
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

export interface ColorWheelProps {
  hue: number;
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
  onChange: (hue: number) => void;
  onCommit?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export function ColorWheel({
  hue,
  disabled = false,
  locale = "en",
  labels,
  onChange,
  onCommit,
  className,
  children,
}: ColorWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const t = getLabels(locale, labels);
  const pure = `hsl(${hue} 100% 50%)`;
  const thumb = wheelHueThumbPosition(hue, 0.88);

  const moveTo = (e: React.PointerEvent) => {
    const el = wheelRef.current;
    if (!el) return;
    const next = pointToWheelHue(e.clientX, e.clientY, el.getBoundingClientRect());
    onChange(next);
  };

  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    setIsDragging(false);
    onCommit?.();
  };

  return (
    <div
      ref={wheelRef}
      data-slot="color-wheel"
      data-dragging={isDragging ? "true" : undefined}
      className={cn("cp-wheel", className)}
    >
      <div
        data-slot="wheel-ring"
        role="slider"
        aria-label={t.colorWheel}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hue)}
        aria-valuetext={`${Math.round(hue)}°`}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        className="cp-wheel-ring"
        onPointerDown={(e) => {
          if (disabled) return;
          dragging.current = true;
          setIsDragging(true);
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
          setIsDragging(false);
        }}
        onLostPointerCapture={() => {
          dragging.current = false;
          setIsDragging(false);
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          const next = stepHueFromKey(e.key, hue, e.shiftKey);
          if (next === null) return;
          e.preventDefault();
          onChange(next);
          onCommit?.();
        }}
      />
      <span
        data-slot="wheel-thumb"
        className="cp-wheel-thumb"
        style={{ left: `${thumb.left}%`, top: `${thumb.top}%`, backgroundColor: toSafeCssColor(pure) }}
      />
      {children && <div className="cp-wheel-inner">{children}</div>}
    </div>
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
      <span className="cp-swatch-fill" style={{ backgroundColor: toSafeCssColor(color) }} />
    </span>
  );
}

export interface ContrastBadgeProps {
  foreground: string;
  background: string;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  className?: string;
}

export function ContrastBadge({ foreground, background, locale = "en", dir, labels, className }: ContrastBadgeProps) {
  const report = getContrastReport(foreground, background);
  if (!report) return null;
  const t = getLabels(locale, labels);
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);
  return (
    // biome-ignore lint/a11y/useSemanticElements: non-form ARIA group for contrast readout
    <div
      data-slot="contrast-badge"
      role="group"
      dir={resolvedDir}
      aria-label={`${t.contrastLabel}: ${report.ratio}:1 (${report.level})`}
      className={cn("cp-contrast-badge", className)}
    >
      <span
        className="cp-contrast-sample"
        style={{ backgroundColor: toSafeCssColor(background), color: toSafeCssColor(foreground) }}
        aria-hidden="true"
      >
        Aa
      </span>
      <span className="cp-contrast-ratio">{report.ratio.toFixed(2)}:1</span>
      <span className="cp-contrast-pill" data-pass={report.aa ? "true" : "false"}>
        {report.level}
      </span>
    </div>
  );
}

export interface SwatchGridProps {
  colors: readonly string[];
  value?: string;
  columns?: number;
  variant?: "square" | "circle";
  disabled?: boolean;
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
  onSelect: (color: string) => void;
  className?: string;
}

export function SwatchGrid({
  colors,
  value = "",
  columns,
  variant = "square",
  disabled = false,
  locale = "en",
  labels,
  onSelect,
  className,
}: SwatchGridProps) {
  const cols = columns ?? (variant === "circle" ? 7 : 12);
  const t = getLabels(locale, labels);
  return (
    // biome-ignore lint/a11y/useSemanticElements: non-form ARIA group for color swatch grid
    <div
      data-slot="swatch-grid"
      data-variant={variant}
      role="group"
      aria-label={t.colorSwatches}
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
            aria-label={t.selectColor(c)}
            aria-pressed={active}
            title={c}
            disabled={disabled}
            className={variant === "circle" ? "cp-circle-swatch" : "cp-grid-swatch"}
            style={{ backgroundColor: toSafeCssColor(c) }}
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
  locale?: ColorPickerLocale;
  labels?: Partial<ColorPickerLabels>;
  onColorString: (input: string) => boolean;
  onRgbChange: (r: number, g: number, b: number) => void;
  onHslChange: (h: number, sPercent: number, lPercent: number) => void;
  onOklchChange?: (lPercent: number, c: number, h: number) => void;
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
  locale = "en",
  labels,
  onColorString,
  onRgbChange,
  onHslChange,
  onOklchChange,
  onAlphaChange,
  onCommit,
  className,
}: ColorFormatInputProps) {
  const [innerFormat, setInnerFormat] = useState<ColorFormat>(defaultFormat);
  const format = controlledFormat ?? innerFormat;
  const formattedHex = enableAlpha ? snapshot.hexa : snapshot.hex;
  const [hexInput, setHexInput] = useState(formattedHex);
  const hexFocused = useRef(false);
  const t = getLabels(locale, labels);

  useEffect(() => {
    if (!hexFocused.current) setHexInput(formattedHex);
  }, [formattedHex]);

  const cycleFormat = () => {
    const idx = FORMAT_ORDER.indexOf(format);
    const next = FORMAT_ORDER[(idx + 1) % FORMAT_ORDER.length];
    if (controlledFormat === undefined) setInnerFormat(next);
    onFormatChange?.(next);
  };

  const { rgba, hsla, oklcha, hsva } = snapshot;

  const handleStepKey = (
    e: React.KeyboardEvent<HTMLInputElement>,
    current: number,
    min: number,
    max: number,
    apply: (next: number) => void,
    baseStep = 1,
  ) => {
    const next = stepChannelFromKey(e.key, current, min, max, e.shiftKey, baseStep);
    if (next === null) return;
    e.preventDefault();
    apply(next);
  };

  return (
    <div data-slot="format-bar" data-format={format} className={cn("cp-format-bar", className)}>
      <div className="cp-format-fields">
        {format === "hex" && (
          <label key="hex" className="cp-format-hex-wrap">
            <input
              data-slot="hex-input"
              aria-label={t.hexValue}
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
          <div key="rgb" data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} className="cp-channels">
            {(["r", "g", "b"] as const).map((ch) => (
              <label key={ch} className="cp-channel">
                <input
                  type="number"
                  data-slot={`channel-${ch}`}
                  aria-label={ch === "r" ? t.red : ch === "g" ? t.green : t.blue}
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
                  onKeyDown={(e) =>
                    handleStepKey(e, rgba[ch], 0, 255, (next) => {
                      const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: next };
                      onRgbChange(n.r, n.g, n.b);
                    })
                  }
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
                  aria-label={t.alphaPercentage}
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
                  onKeyDown={(e) =>
                    handleStepKey(e, Math.round(hsva.a * 100), 0, 100, (next) => onAlphaChange(next / 100))
                  }
                  onBlur={() => onCommit?.()}
                />
                <span>a%</span>
              </label>
            )}
          </div>
        )}

        {format === "hsl" && (
          <div key="hsl" data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} className="cp-channels">
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-h"
                aria-label={t.hueChannel}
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
                onKeyDown={(e) =>
                  handleStepKey(e, Math.round(hsla.h), 0, 360, (next) => onHslChange(next, hsla.s * 100, hsla.l * 100))
                }
                onBlur={() => onCommit?.()}
              />
              <span>h</span>
            </label>
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-s"
                aria-label={t.saturationPercentage}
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
                onKeyDown={(e) =>
                  handleStepKey(e, Math.round(hsla.s * 100), 0, 100, (next) => onHslChange(hsla.h, next, hsla.l * 100))
                }
                onBlur={() => onCommit?.()}
              />
              <span>s%</span>
            </label>
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-l"
                aria-label={t.lightnessPercentage}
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
                onKeyDown={(e) =>
                  handleStepKey(e, Math.round(hsla.l * 100), 0, 100, (next) => onHslChange(hsla.h, hsla.s * 100, next))
                }
                onBlur={() => onCommit?.()}
              />
              <span>l%</span>
            </label>
            {enableAlpha && (
              <label className="cp-channel">
                <input
                  type="number"
                  data-slot="channel-a"
                  aria-label={t.alphaPercentage}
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
                  onKeyDown={(e) =>
                    handleStepKey(e, Math.round(hsva.a * 100), 0, 100, (next) => onAlphaChange(next / 100))
                  }
                  onBlur={() => onCommit?.()}
                />
                <span>a%</span>
              </label>
            )}
          </div>
        )}

        {format === "oklch" && (
          <div key="oklch" data-slot="channels" data-alpha={enableAlpha ? "true" : undefined} className="cp-channels">
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-oklch-l"
                aria-label={t.oklchLightnessPercentage}
                min={0}
                max={100}
                disabled={disabled}
                value={Math.round(oklcha.l * 100)}
                className="cp-number-input"
                onChange={(e) => {
                  if (e.target.value.trim() === "") return;
                  const parsed = Number(e.target.value);
                  if (!Number.isFinite(parsed)) return;
                  onOklchChange?.(parsed, oklcha.c, oklcha.h);
                }}
                onKeyDown={(e) =>
                  handleStepKey(e, Math.round(oklcha.l * 100), 0, 100, (next) =>
                    onOklchChange?.(next, oklcha.c, oklcha.h),
                  )
                }
                onBlur={() => onCommit?.()}
              />
              <span>l%</span>
            </label>
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-oklch-c"
                aria-label={t.oklchChroma}
                min={0}
                max={0.4}
                step={0.01}
                disabled={disabled}
                value={Math.round(oklcha.c * 1000) / 1000}
                className="cp-number-input"
                onChange={(e) => {
                  if (e.target.value.trim() === "") return;
                  const parsed = Number(e.target.value);
                  if (!Number.isFinite(parsed)) return;
                  onOklchChange?.(oklcha.l * 100, parsed, oklcha.h);
                }}
                onKeyDown={(e) =>
                  handleStepKey(
                    e,
                    oklcha.c,
                    0,
                    0.4,
                    (next) => onOklchChange?.(oklcha.l * 100, Math.round(next * 1000) / 1000, oklcha.h),
                    0.01,
                  )
                }
                onBlur={() => onCommit?.()}
              />
              <span>c</span>
            </label>
            <label className="cp-channel">
              <input
                type="number"
                data-slot="channel-oklch-h"
                aria-label={t.oklchHue}
                min={0}
                max={360}
                disabled={disabled}
                value={Math.round(oklcha.h)}
                className="cp-number-input"
                onChange={(e) => {
                  if (e.target.value.trim() === "") return;
                  const parsed = Number(e.target.value);
                  if (!Number.isFinite(parsed)) return;
                  onOklchChange?.(oklcha.l * 100, oklcha.c, parsed);
                }}
                onKeyDown={(e) =>
                  handleStepKey(e, Math.round(oklcha.h), 0, 360, (next) =>
                    onOklchChange?.(oklcha.l * 100, oklcha.c, next),
                  )
                }
                onBlur={() => onCommit?.()}
              />
              <span>h</span>
            </label>
            {enableAlpha && (
              <label className="cp-channel">
                <input
                  type="number"
                  data-slot="channel-a"
                  aria-label={t.alphaPercentage}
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
                  onKeyDown={(e) =>
                    handleStepKey(e, Math.round(hsva.a * 100), 0, 100, (next) => onAlphaChange(next / 100))
                  }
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
          aria-label={t.formatToggle}
          title={`${t.formatToggle} (HEX / RGB / HSL / OKLCH)`}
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
