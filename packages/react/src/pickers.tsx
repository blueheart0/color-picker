import {
  CIRCLE_PALETTE,
  COMPACT_PALETTE,
  type ColorFormat,
  type ColorPickerTheme,
  getContrastColor,
  getSliderSwatches,
  isSameColor,
  pickWithEyeDropper,
  SWATCH_GROUPS,
  type SwatchGroup,
} from "@blueheart0/color-picker-core";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import {
  AlphaSlider,
  CheckIcon,
  ColorArea,
  ColorFormatInput,
  ColorSwatch,
  HueSlider,
  PipetteIcon,
  SwatchGrid,
} from "./primitives";
import { useColorController } from "./useColorController";

export interface ChromeColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  enableAlpha?: boolean;
  defaultFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  className?: string;
}

export function ChromeColorPicker({
  value,
  defaultValue = "#336699",
  onChange,
  enableAlpha = true,
  defaultFormat = "hex",
  disabled = false,
  theme = "neutral",
  className,
}: ChromeColorPickerProps) {
  const { controller, snap, eyeDropper, emit } = useColorController({
    value,
    defaultValue,
    enableAlpha,
    onChange,
  });

  return (
    <div
      data-slot="chrome-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      className={cn("cp-root cp-chrome", className)}
    >
      <ColorArea
        hsva={snap.hsva}
        hex={snap.hex}
        disabled={disabled}
        onChange={(s, v) => {
          controller.setSV(s, v);
          emit();
        }}
        onCommit={emit}
      />

      <div className="cp-chrome-body">
        <div className="cp-chrome-controls">
          {eyeDropper && (
            <button
              type="button"
              data-slot="eyedropper"
              aria-label="Pick color from screen"
              disabled={disabled}
              className="cp-icon-btn"
              onClick={async () => {
                const picked = await pickWithEyeDropper();
                if (picked && controller.setColor(picked)) emit();
              }}
            >
              <PipetteIcon />
            </button>
          )}
          <ColorSwatch color={snap.rgbString} circle />
          <div className="cp-slider-stack">
            <HueSlider
              hue={snap.hsva.h}
              disabled={disabled}
              onChange={(h) => {
                controller.setHue(h);
                emit();
              }}
              onCommit={emit}
            />
            {enableAlpha && (
              <AlphaSlider
                alpha={snap.hsva.a}
                rgba={snap.rgba}
                rgbString={snap.rgbString}
                disabled={disabled}
                onChange={(a) => {
                  controller.setAlpha(a);
                  emit();
                }}
                onCommit={emit}
              />
            )}
          </div>
        </div>

        <ColorFormatInput
          snapshot={snap}
          defaultFormat={defaultFormat}
          allowFormatToggle
          enableAlpha={enableAlpha}
          disabled={disabled}
          onColorString={(input) => {
            const ok = controller.setColor(input);
            if (ok) emit();
            return ok;
          }}
          onRgbChange={(r, g, b) => {
            controller.setRgb(r, g, b);
            emit();
          }}
          onHslChange={(h, s, l) => {
            controller.setHsl(h, s, l);
            emit();
          }}
          onAlphaChange={(a) => {
            controller.setAlpha(a);
            emit();
          }}
          onCommit={emit}
        />
      </div>
    </div>
  );
}

export interface CompactColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  colors?: readonly string[];
  disabled?: boolean;
  theme?: ColorPickerTheme;
  className?: string;
}

export function CompactColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  colors = COMPACT_PALETTE,
  disabled = false,
  theme = "neutral",
  className,
}: CompactColorPickerProps) {
  const { controller, snap, emit } = useColorController({ value, defaultValue, onChange });
  const [hexInput, setHexInput] = useState(snap.hex);
  const hexFocused = useRef(false);

  useEffect(() => {
    if (!hexFocused.current) setHexInput(snap.hex);
  }, [snap.hex]);

  return (
    <div
      data-slot="compact-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      className={cn("cp-root cp-compact", className)}
    >
      <SwatchGrid
        colors={colors}
        value={snap.hex}
        columns={12}
        variant="square"
        disabled={disabled}
        onSelect={(c) => {
          controller.setColor(c);
          emit();
        }}
      />
      <div className="cp-compact-footer">
        <ColorSwatch color={snap.hex} />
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
            setHexInput(controller.snapshot.hex);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              hexFocused.current = false;
              setHexInput(controller.snapshot.hex);
              emit();
            }
          }}
        />
      </div>
    </div>
  );
}

export interface CircleColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  colors?: readonly string[];
  columns?: number;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  className?: string;
}

export function CircleColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  colors = CIRCLE_PALETTE,
  columns = 7,
  disabled = false,
  theme = "neutral",
  className,
}: CircleColorPickerProps) {
  const { controller, snap, emit } = useColorController({ value, defaultValue, onChange });

  return (
    <div
      data-slot="circle-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      className={cn("cp-root cp-circle", className)}
    >
      <SwatchGrid
        colors={colors}
        value={snap.hex}
        columns={columns}
        variant="circle"
        disabled={disabled}
        onSelect={(c) => {
          controller.setColor(c);
          emit();
        }}
      />
    </div>
  );
}

export interface SwatchesColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  groups?: readonly SwatchGroup[];
  disabled?: boolean;
  theme?: ColorPickerTheme;
  className?: string;
}

export function SwatchesColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  groups = SWATCH_GROUPS,
  disabled = false,
  theme = "neutral",
  className,
}: SwatchesColorPickerProps) {
  const { controller, snap, emit } = useColorController({ value, defaultValue, onChange });

  return (
    <div
      data-slot="swatches-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      className={cn("cp-root cp-swatches", className)}
    >
      <div className="cp-swatches-matrix" style={{ "--cp-group-cols": String(groups.length) } as React.CSSProperties}>
        {groups.map((group) => (
          <div key={group.name} className="cp-swatch-col">
            {group.colors.map((c) => {
              const active = isSameColor(c, snap.hex);
              return (
                <button
                  key={c}
                  type="button"
                  data-slot="shade-swatch"
                  data-active={active ? "true" : undefined}
                  aria-label={`${group.name} ${c}`}
                  aria-pressed={active}
                  title={`${group.name} ${c}`}
                  disabled={disabled}
                  className="cp-shade-btn"
                  style={{ background: c }}
                  onClick={() => {
                    controller.setColor(c);
                    emit();
                  }}
                >
                  {active && <CheckIcon color={getContrastColor(c)} />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface SliderColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  className?: string;
}

export function SliderColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  disabled = false,
  theme = "neutral",
  className,
}: SliderColorPickerProps) {
  const { controller, snap, emit } = useColorController({ value, defaultValue, onChange });
  const swatches = getSliderSwatches(snap.hsva.h);

  return (
    <div
      data-slot="slider-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      className={cn("cp-root cp-slider-picker", className)}
    >
      <HueSlider
        hue={snap.hsva.h}
        disabled={disabled}
        onChange={(h) => {
          controller.setHue(h);
          emit();
        }}
        onCommit={emit}
      />
      <div className="cp-slider-strip">
        {swatches.map((chip) => {
          const active = isSameColor(chip.hex, snap.hex);
          return (
            <button
              key={chip.hex}
              type="button"
              data-slot="strip-swatch"
              data-active={active ? "true" : undefined}
              aria-label={`Select shade ${chip.hex}`}
              aria-pressed={active}
              title={chip.hex}
              disabled={disabled}
              className="cp-strip-swatch"
              style={{ background: chip.hex }}
              onClick={() => {
                controller.setSV(chip.s, chip.v);
                emit();
              }}
            >
              {active && <CheckIcon color={getContrastColor(chip.hex)} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
