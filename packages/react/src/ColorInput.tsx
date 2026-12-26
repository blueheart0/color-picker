import {
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorPickerVariant,
  type ColorSnapshot,
  computePopoverPosition,
  formatSnapshot,
  getLabels,
  getLocaleDirection,
  type PopoverAlign,
  type PopoverSide,
  parseColor,
  rgbToHsv,
  type SwatchGroup,
  snapshotFrom,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ColorPicker } from "./ColorPicker";
import { cn } from "./cn";
import {
  ChromeColorPicker,
  CircleColorPicker,
  CompactColorPicker,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "./pickers";
import { CheckIcon, CloseIcon, CopyIcon } from "./primitives";

export interface ColorInputProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, snapshot?: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot?: ColorSnapshot) => void;
  variant?: ColorPickerVariant;
  outputFormat?: ColorFormat;
  enableAlpha?: boolean;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
  name?: string;
  placeholder?: string;
  clearable?: boolean;
  copyable?: boolean;
  allowEmpty?: boolean;
  colors?: readonly string[];
  groups?: readonly SwatchGroup[];
  side?: PopoverSide;
  align?: PopoverAlign;
  className?: string;
}

export function ColorInput({
  value: controlledValue,
  defaultValue = "#3B82F6",
  onChange,
  onChangeEnd,
  variant = "chrome",
  outputFormat = "hex",
  enableAlpha = false,
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  contrastAgainst,
  name,
  placeholder,
  clearable = false,
  copyable = false,
  allowEmpty = false,
  colors,
  groups,
  side = "bottom",
  align = "start",
  className,
}: ColorInputProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [draft, setDraft] = useState(controlledValue ?? defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, side });
  const focused = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogId = useId();
  const t = getLabels(locale, labels);
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);

  const currentValue = controlledValue ?? innerValue;
  const parsed = currentValue.trim() ? parseColor(currentValue) : null;

  useEffect(() => {
    if (!focused.current) setDraft(currentValue);
  }, [currentValue]);

  const setOpen = useCallback((next: boolean, restoreFocus = false) => {
    setIsOpen(next);
    if (!next && restoreFocus) triggerRef.current?.focus();
  }, []);

  const updatePosition = useCallback(() => {
    const anchor = rootRef.current;
    const panelEl = panelRef.current;
    if (!anchor || !panelEl) return;
    const effectiveDir: ColorPickerDirection =
      resolvedDir ?? (getComputedStyle(anchor).direction === "rtl" ? "rtl" : "ltr");
    const pos = computePopoverPosition(
      anchor.getBoundingClientRect(),
      { width: panelEl.offsetWidth || 256, height: panelEl.offsetHeight || 280 },
      { width: window.innerWidth, height: window.innerHeight },
      { side, align, dir: effectiveDir },
    );
    setCoords(pos);
  }, [side, align, resolvedDir]);

  useEffect(() => {
    if (isOpen) {
      if (closeTimerRef.current !== undefined) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = undefined;
      }
      setClosing(false);
      setRendered(true);
      return;
    }
    if (!rendered) return;
    const panelEl = panelRef.current;
    if (!panelEl || typeof panelEl.getAnimations !== "function") {
      setClosing(false);
      setRendered(false);
      return;
    }
    setClosing(true);
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (closeTimerRef.current !== undefined) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = undefined;
      }
      setClosing(false);
      setRendered(false);
    };
    const onAnimationEnd = (e: AnimationEvent) => {
      if (e.target === panelEl) finish();
    };
    panelEl.addEventListener("animationend", onAnimationEnd);
    closeTimerRef.current = window.setTimeout(finish, 200);
    return () => {
      panelEl.removeEventListener("animationend", onAnimationEnd);
      if (closeTimerRef.current !== undefined) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = undefined;
      }
    };
  }, [isOpen, rendered]);

  useLayoutEffect(() => {
    const panelEl = panelRef.current;
    if (!rendered || !panelEl) return;
    if (typeof panelEl.showPopover === "function") {
      panelEl.setAttribute("popover", "manual");
      try {
        panelEl.showPopover();
      } catch {
        // Already open.
      }
    }
    updatePosition();
    return () => {
      if (typeof panelEl.hidePopover === "function") {
        try {
          panelEl.hidePopover();
        } catch {
          // Already hidden.
        }
      }
    };
  }, [rendered, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    const root = rootRef.current;
    const onFocusOut = (e: FocusEvent) => {
      const target = e.relatedTarget;
      if (!(target instanceof Node)) return;
      if (root?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || rootRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false, true);
      }
    };
    root?.addEventListener("focusout", onFocusOut);
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      root?.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, setOpen, updatePosition]);

  const emitValue = (next: string, snap?: ColorSnapshot, commit = false) => {
    if (controlledValue === undefined) setInnerValue(next);
    onChange?.(next, snap);
    if (commit) onChangeEnd?.(next, snap);
  };

  const handleCopy = async () => {
    if (!currentValue || disabled) return;
    try {
      await navigator.clipboard?.writeText(currentValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // Clipboard API unavailable.
    }
  };

  const pickerValue = parsed ? currentValue : "#3B82F6";

  const renderPicker = () => {
    const common = {
      value: pickerValue,
      onChange: (v: string, s: ColorSnapshot) => emitValue(v, s, false),
      onChangeEnd: (v: string, s: ColorSnapshot) => onChangeEnd?.(v, s),
      outputFormat,
      theme,
      disabled,
      locale,
      dir: resolvedDir,
      labels,
    };
    switch (variant) {
      case "wheel":
        return <WheelColorPicker {...common} enableAlpha={enableAlpha} contrastAgainst={contrastAgainst} />;
      case "chrome":
        return <ChromeColorPicker {...common} enableAlpha={enableAlpha} contrastAgainst={contrastAgainst} />;
      case "compact":
        return <CompactColorPicker {...common} colors={colors} />;
      case "circle":
        return <CircleColorPicker {...common} colors={colors} />;
      case "swatches":
        return <SwatchesColorPicker {...common} groups={groups} />;
      case "slider":
        return <SliderColorPicker {...common} />;
      default:
        return <ColorPicker {...common} enableAlpha={enableAlpha} contrastAgainst={contrastAgainst} />;
    }
  };

  return (
    <div ref={rootRef} data-slot="color-input" dir={resolvedDir} className={cn("cp-color-input-root", className)}>
      {name && <input type="hidden" name={name} value={currentValue} />}
      <div className="cp-input-group" data-disabled={disabled ? "true" : undefined}>
        <button
          ref={triggerRef}
          type="button"
          data-slot="color-input-trigger"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? dialogId : undefined}
          aria-label={parsed ? `${t.openPicker}: ${currentValue}` : t.emptyColor}
          disabled={disabled}
          className="cp-input-swatch-btn"
          onClick={() => setOpen(!isOpen)}
        >
          {parsed ? (
            <span className="cp-swatch-fill" style={{ backgroundColor: toSafeCssColor(currentValue) }} />
          ) : (
            <span className="cp-input-empty-slash" aria-hidden="true" />
          )}
        </button>

        <input
          data-slot="color-input-field"
          aria-label={t.formatValue(outputFormat)}
          value={draft}
          placeholder={placeholder ?? (outputFormat === "hex" ? "#3B82F6" : `${outputFormat}(...)`)}
          disabled={disabled}
          spellCheck={false}
          className="cp-input-field"
          onFocus={() => {
            focused.current = true;
          }}
          onChange={(e) => {
            const raw = e.target.value;
            setDraft(raw);
            if (raw.trim() === "" && allowEmpty) {
              emitValue("", undefined, false);
              return;
            }
            const nextParsed = parseColor(raw);
            if (nextParsed) {
              const snap = snapshotFrom(rgbToHsv(nextParsed));
              emitValue(formatSnapshot(snap, outputFormat, enableAlpha), snap, false);
            }
          }}
          onBlur={() => {
            focused.current = false;
            if (draft.trim() === "" && allowEmpty) {
              setDraft("");
              emitValue("", undefined, true);
              return;
            }
            const nextParsed = parseColor(draft);
            if (nextParsed) {
              const snap = snapshotFrom(rgbToHsv(nextParsed));
              const formatted = formatSnapshot(snap, outputFormat, enableAlpha);
              setDraft(formatted);
              emitValue(formatted, snap, true);
            } else {
              setDraft(currentValue);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              focused.current = false;
              const nextParsed = parseColor(draft);
              if (nextParsed) {
                const snap = snapshotFrom(rgbToHsv(nextParsed));
                const formatted = formatSnapshot(snap, outputFormat, enableAlpha);
                setDraft(formatted);
                emitValue(formatted, snap, true);
              } else if (draft.trim() === "" && allowEmpty) {
                emitValue("", undefined, true);
              } else {
                setDraft(currentValue);
              }
            }
          }}
        />

        {copyable && currentValue && (
          <button
            type="button"
            data-slot="color-input-copy"
            data-copied={copied ? "true" : undefined}
            aria-label={copied ? t.copied : t.copyColor}
            title={copied ? t.copied : t.copyColor}
            disabled={disabled}
            className="cp-input-icon-btn"
            onClick={handleCopy}
          >
            {copied ? <CheckIcon color="currentColor" /> : <CopyIcon />}
          </button>
        )}

        {clearable && currentValue && (
          <button
            type="button"
            data-slot="color-input-clear"
            aria-label={t.clearColor}
            title={t.clearColor}
            disabled={disabled}
            className="cp-input-icon-btn"
            onClick={() => {
              setDraft("");
              emitValue("", undefined, true);
            }}
          >
            <CloseIcon />
          </button>
        )}
      </div>

      <span className="cp-sr-only" aria-live="polite" aria-atomic="true">
        {copied ? t.copied : ""}
      </span>

      {rendered && (
        <div
          ref={panelRef}
          id={dialogId}
          role="dialog"
          dir={resolvedDir}
          aria-label={t.colorPicker}
          data-slot="popover-content"
          data-side={coords.side}
          data-closing={closing ? "true" : undefined}
          className="cp-popover-content"
          style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
        >
          {renderPicker()}
        </div>
      )}
    </div>
  );
}
