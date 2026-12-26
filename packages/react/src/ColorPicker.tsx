import {
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  clamp,
  getLabels,
  getLocaleDirection,
  pickWithEyeDropper,
  stepChannelFromKey,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { AlphaSlider, ColorArea, ColorSwatch, ContrastBadge, HueSlider, PipetteIcon } from "./primitives";
import { useColorController } from "./useColorController";

export type { ColorPickerTheme };

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  /** Called on every change with the formatted string and full snapshot. */
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  /** Called when an interaction commits (pointer up, key commit, enter, blur, preset click). */
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  outputFormat?: ColorFormat;
  enableAlpha?: boolean;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
  name?: string;
  recentColors?: string[];
  onRecentColorsChange?: (colors: string[]) => void;
  className?: string;
}

const CHANNELS = ["r", "g", "b"] as const;

export function ColorPicker({
  value,
  defaultValue = "#FF0000",
  onChange,
  onChangeEnd,
  outputFormat = "hex",
  enableAlpha = false,
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  contrastAgainst,
  name,
  recentColors = [],
  onRecentColorsChange,
  className,
}: ColorPickerProps) {
  const { controller, snap, eyeDropper, out, emit, commit } = useColorController({
    value,
    defaultValue,
    enableAlpha,
    outputFormat,
    recentColors,
    onChange,
    onChangeEnd,
    onRecentColorsChange,
  });
  const t = getLabels(locale, labels);
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);
  const formattedValue = out(snap);
  const [hexInput, setHexInput] = useState(enableAlpha ? snap.hexa : snap.hex);
  const hexFocused = useRef(false);

  const displayedHex = enableAlpha ? snap.hexa : snap.hex;
  useEffect(() => {
    if (!hexFocused.current) setHexInput(displayedHex);
  }, [displayedHex]);

  const { hsva, rgba } = snap;

  return (
    <div
      data-slot="color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      dir={resolvedDir}
      className={cn("cp-root", className)}
    >
      {name && <input type="hidden" name={name} value={formattedValue} />}

      <ColorArea
        hsva={hsva}
        hex={snap.hex}
        disabled={disabled}
        locale={locale}
        labels={labels}
        onChange={(s, v) => {
          controller.setSV(s, v);
          emit();
        }}
        onCommit={commit}
      />

      <HueSlider
        hue={hsva.h}
        disabled={disabled}
        locale={locale}
        labels={labels}
        onChange={(h) => {
          controller.setHue(h);
          emit();
        }}
        onCommit={commit}
      />

      {enableAlpha && (
        <AlphaSlider
          alpha={hsva.a}
          rgba={rgba}
          rgbString={snap.rgbString}
          disabled={disabled}
          locale={locale}
          labels={labels}
          onChange={(a) => {
            controller.setAlpha(a);
            emit();
          }}
          onCommit={commit}
        />
      )}

      <div data-slot="hex-row" className="cp-row">
        {eyeDropper && (
          <button
            type="button"
            data-slot="eyedropper"
            aria-label={t.eyedropper}
            disabled={disabled}
            className="cp-icon-btn"
            onClick={async () => {
              const picked = await pickWithEyeDropper();
              if (picked && controller.setColor(picked)) commit();
            }}
          >
            <PipetteIcon />
          </button>
        )}
        <ColorSwatch color={snap.rgbString} />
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
            if (controller.setColor(e.target.value)) emit();
          }}
          onBlur={() => {
            hexFocused.current = false;
            setHexInput(enableAlpha ? controller.snapshot.hexa : controller.snapshot.hex);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              hexFocused.current = false;
              setHexInput(enableAlpha ? controller.snapshot.hexa : controller.snapshot.hex);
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
              aria-label={ch === "r" ? t.red : ch === "g" ? t.green : t.blue}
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
              onKeyDown={(e) => {
                const next = stepChannelFromKey(e.key, rgba[ch], 0, 255, e.shiftKey);
                if (next === null) return;
                e.preventDefault();
                const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: next };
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
              aria-label={t.alphaPercentage}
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
              onKeyDown={(e) => {
                const next = stepChannelFromKey(e.key, Math.round(hsva.a * 100), 0, 100, e.shiftKey);
                if (next === null) return;
                e.preventDefault();
                controller.setAlpha(next / 100);
                emit();
              }}
              onBlur={commit}
            />
            a%
          </label>
        )}
      </div>

      {contrastAgainst && (
        <ContrastBadge foreground={snap.hex} background={contrastAgainst} locale={locale} labels={labels} />
      )}

      {recentColors.length > 0 && (
        // biome-ignore lint/a11y/useSemanticElements: non-form ARIA group for recent color swatches
        <div data-slot="recent" role="group" aria-label={t.recentColors} className="cp-recent">
          {recentColors.map((c) => (
            <button
              key={c}
              type="button"
              data-slot="recent-swatch"
              title={c}
              disabled={disabled}
              aria-label={t.selectColor(c)}
              className="cp-recent-btn"
              style={{ backgroundColor: toSafeCssColor(c) }}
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
