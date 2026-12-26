import {
  CIRCLE_PALETTE,
  COMPACT_PALETTE,
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorSnapshot,
  getContrastColor,
  getLabels,
  getLocaleDirection,
  getSliderSwatches,
  isSameColor,
  pickWithEyeDropper,
  SWATCH_GROUPS,
  type SwatchGroup,
  toSafeCssColor,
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
  ColorWheel,
  ContrastBadge,
  HueSlider,
  PipetteIcon,
  SwatchGrid,
} from "./primitives";
import { useColorController } from "./useColorController";

export interface ChromeColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  outputFormat?: ColorFormat;
  enableAlpha?: boolean;
  defaultFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
  className?: string;
}

export function ChromeColorPicker({
  value,
  defaultValue = "#336699",
  onChange,
  onChangeEnd,
  outputFormat = "hex",
  enableAlpha = true,
  defaultFormat = "hex",
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  contrastAgainst,
  className,
}: ChromeColorPickerProps) {
  const { controller, snap, eyeDropper, emit, commit } = useColorController({
    value,
    defaultValue,
    enableAlpha,
    outputFormat,
    onChange,
    onChangeEnd,
  });
  const t = getLabels(locale, labels);
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

  return (
    <div
      data-slot="chrome-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      dir={resolvedDir}
      className={cn("cp-root cp-chrome", className)}
    >
      <ColorArea
        hsva={snap.hsva}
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

      <div className="cp-chrome-body">
        <div className="cp-chrome-controls">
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
          <ColorSwatch color={snap.rgbString} circle />
          <div className="cp-slider-stack">
            <HueSlider
              hue={snap.hsva.h}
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
                alpha={snap.hsva.a}
                rgba={snap.rgba}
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
          </div>
        </div>

        <ColorFormatInput
          snapshot={snap}
          defaultFormat={defaultFormat}
          allowFormatToggle
          enableAlpha={enableAlpha}
          disabled={disabled}
          locale={locale}
          labels={labels}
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
          onOklchChange={(l, c, h) => {
            controller.setOklch(l, c, h);
            emit();
          }}
          onAlphaChange={(a) => {
            controller.setAlpha(a);
            emit();
          }}
          onCommit={commit}
        />

        {contrastAgainst && (
          <ContrastBadge foreground={snap.hex} background={contrastAgainst} locale={locale} labels={labels} />
        )}
      </div>
    </div>
  );
}

export interface WheelColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  outputFormat?: ColorFormat;
  enableAlpha?: boolean;
  defaultFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
  className?: string;
}

export function WheelColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  onChangeEnd,
  outputFormat = "hex",
  enableAlpha = false,
  defaultFormat = "hex",
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  contrastAgainst,
  className,
}: WheelColorPickerProps) {
  const { controller, snap, emit, commit } = useColorController({
    value,
    defaultValue,
    enableAlpha,
    outputFormat,
    onChange,
    onChangeEnd,
  });
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

  return (
    <div
      data-slot="wheel-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      dir={resolvedDir}
      className={cn("cp-root cp-wheel-picker", className)}
    >
      <ColorWheel
        hue={snap.hsva.h}
        disabled={disabled}
        locale={locale}
        labels={labels}
        onChange={(h) => {
          controller.setHue(h);
          emit();
        }}
        onCommit={commit}
      >
        <ColorArea
          hsva={snap.hsva}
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
      </ColorWheel>

      {enableAlpha && (
        <AlphaSlider
          alpha={snap.hsva.a}
          rgba={snap.rgba}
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

      <ColorFormatInput
        snapshot={snap}
        defaultFormat={defaultFormat}
        allowFormatToggle
        enableAlpha={enableAlpha}
        disabled={disabled}
        locale={locale}
        labels={labels}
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
        onOklchChange={(l, c, h) => {
          controller.setOklch(l, c, h);
          emit();
        }}
        onAlphaChange={(a) => {
          controller.setAlpha(a);
          emit();
        }}
        onCommit={commit}
      />

      {contrastAgainst && (
        <ContrastBadge foreground={snap.hex} background={contrastAgainst} locale={locale} labels={labels} />
      )}
    </div>
  );
}

export interface CompactColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  outputFormat?: ColorFormat;
  colors?: readonly string[];
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  className?: string;
}

export function CompactColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  onChangeEnd,
  outputFormat = "hex",
  colors = COMPACT_PALETTE,
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  className,
}: CompactColorPickerProps) {
  const { controller, snap, emit, commit } = useColorController({
    value,
    defaultValue,
    outputFormat,
    onChange,
    onChangeEnd,
  });
  const t = getLabels(locale, labels);
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);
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
      dir={resolvedDir}
      className={cn("cp-root cp-compact", className)}
    >
      <SwatchGrid
        colors={colors}
        value={snap.hex}
        columns={12}
        variant="square"
        disabled={disabled}
        locale={locale}
        labels={labels}
        onSelect={(c) => {
          controller.setColor(c);
          commit();
        }}
      />
      <div className="cp-compact-footer">
        <ColorSwatch color={snap.hex} />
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
            setHexInput(controller.snapshot.hex);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              hexFocused.current = false;
              setHexInput(controller.snapshot.hex);
              commit();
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
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  outputFormat?: ColorFormat;
  colors?: readonly string[];
  columns?: number;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  className?: string;
}

export function CircleColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  onChangeEnd,
  outputFormat = "hex",
  colors = CIRCLE_PALETTE,
  columns = 7,
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  className,
}: CircleColorPickerProps) {
  const { controller, snap, commit } = useColorController({
    value,
    defaultValue,
    outputFormat,
    onChange,
    onChangeEnd,
  });
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

  return (
    <div
      data-slot="circle-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      dir={resolvedDir}
      className={cn("cp-root cp-circle", className)}
    >
      <SwatchGrid
        colors={colors}
        value={snap.hex}
        columns={columns}
        variant="circle"
        disabled={disabled}
        locale={locale}
        labels={labels}
        onSelect={(c) => {
          controller.setColor(c);
          commit();
        }}
      />
    </div>
  );
}

export interface SwatchesColorPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  outputFormat?: ColorFormat;
  groups?: readonly SwatchGroup[];
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  className?: string;
}

export function SwatchesColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  onChangeEnd,
  outputFormat = "hex",
  groups = SWATCH_GROUPS,
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  className,
}: SwatchesColorPickerProps) {
  const { controller, snap, commit } = useColorController({
    value,
    defaultValue,
    outputFormat,
    onChange,
    onChangeEnd,
  });
  const t = getLabels(locale, labels);
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

  return (
    <div
      data-slot="swatches-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      dir={resolvedDir}
      className={cn("cp-root cp-swatches", className)}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: non-form ARIA group for color swatch matrix */}
      <div
        className="cp-swatches-matrix"
        role="group"
        aria-label={t.colorSwatches}
        style={{ "--cp-group-cols": String(groups.length) } as React.CSSProperties}
      >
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
                  aria-label={`${group.name} ${t.selectColor(c)}`}
                  aria-pressed={active}
                  title={`${group.name} ${c}`}
                  disabled={disabled}
                  className="cp-shade-btn"
                  style={{ backgroundColor: toSafeCssColor(c) }}
                  onClick={() => {
                    controller.setColor(c);
                    commit();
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
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  outputFormat?: ColorFormat;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  className?: string;
}

export function SliderColorPicker({
  value,
  defaultValue = "#3B82F6",
  onChange,
  onChangeEnd,
  outputFormat = "hex",
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  className,
}: SliderColorPickerProps) {
  const { controller, snap, emit, commit } = useColorController({
    value,
    defaultValue,
    outputFormat,
    onChange,
    onChangeEnd,
  });
  const swatches = getSliderSwatches(snap.hsva.h);
  const t = getLabels(locale, labels);
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

  return (
    <div
      data-slot="slider-color-picker"
      data-theme={theme}
      data-disabled={disabled ? "true" : undefined}
      aria-disabled={disabled || undefined}
      dir={resolvedDir}
      className={cn("cp-root cp-slider-picker", className)}
    >
      <HueSlider
        hue={snap.hsva.h}
        disabled={disabled}
        locale={locale}
        labels={labels}
        onChange={(h) => {
          controller.setHue(h);
          emit();
        }}
        onCommit={commit}
      />
      {/* biome-ignore lint/a11y/useSemanticElements: non-form ARIA group for color swatch strip */}
      <div className="cp-slider-strip" role="group" aria-label={t.colorSwatches}>
        {swatches.map((chip) => {
          const active = isSameColor(chip.hex, snap.hex);
          return (
            <button
              key={chip.hex}
              type="button"
              data-slot="strip-swatch"
              data-active={active ? "true" : undefined}
              aria-label={t.selectColor(chip.hex)}
              aria-pressed={active}
              title={chip.hex}
              disabled={disabled}
              className="cp-strip-swatch"
              style={{ backgroundColor: toSafeCssColor(chip.hex) }}
              onClick={() => {
                controller.setSV(chip.s, chip.v);
                commit();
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
