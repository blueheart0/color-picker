import { type ColorPickerTheme, clamp, pickWithEyeDropper } from "@blueheart0/color-picker-core";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { AlphaSlider, ColorArea, ColorSwatch, HueSlider, PipetteIcon } from "./primitives";
import { useColorController } from "./useColorController";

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
  const { controller, snap, eyeDropper, out, emit, commit } = useColorController({
    value,
    defaultValue,
    enableAlpha,
    recentColors,
    onChange,
    onRecentColorsChange,
  });
  const formattedHex = out(snap);
  const [hexInput, setHexInput] = useState(formattedHex);
  const hexFocused = useRef(false);

  useEffect(() => {
    if (!hexFocused.current) setHexInput(formattedHex);
  }, [formattedHex]);

  const { hsva, rgba } = snap;

  return (
    <div
      data-slot="color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      className={cn("cp-root", className)}
    >
      <ColorArea
        hsva={hsva}
        hex={snap.hex}
        disabled={disabled}
        onChange={(s, v) => {
          controller.setSV(s, v);
          emit();
        }}
        onCommit={commit}
      />

      <HueSlider
        hue={hsva.h}
        disabled={disabled}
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
            aria-label="Pick color from screen"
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
