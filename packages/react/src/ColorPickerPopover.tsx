import {
  type ColorFormat,
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  type ColorPickerTheme,
  type ColorPickerVariant,
  type ColorSnapshot,
  computePopoverPosition,
  getLabels,
  getLocaleDirection,
  type PopoverAlign,
  type PopoverSide,
  type SwatchGroup,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";
import type React from "react";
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

export interface ColorPickerPopoverProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, snapshot: ColorSnapshot) => void;
  onChangeEnd?: (value: string, snapshot: ColorSnapshot) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: ColorPickerVariant;
  outputFormat?: ColorFormat;
  enableAlpha?: boolean;
  disabled?: boolean;
  theme?: ColorPickerTheme;
  locale?: ColorPickerLocale;
  dir?: ColorPickerDirection;
  labels?: Partial<ColorPickerLabels>;
  contrastAgainst?: string;
  recentColors?: string[];
  onRecentColorsChange?: (colors: string[]) => void;
  colors?: readonly string[];
  groups?: readonly SwatchGroup[];
  side?: PopoverSide;
  align?: PopoverAlign;
  triggerLabel?: string;
  className?: string;
  children?: React.ReactNode;
}

export function ColorPickerPopover({
  value: controlledValue,
  defaultValue = "#336699",
  onChange,
  onChangeEnd,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  variant = "default",
  outputFormat = "hex",
  enableAlpha = false,
  disabled = false,
  theme = "neutral",
  locale = "en",
  dir,
  labels,
  contrastAgainst,
  recentColors = [],
  onRecentColorsChange,
  colors,
  groups,
  side = "bottom",
  align = "start",
  triggerLabel,
  className,
  children,
}: ColorPickerPopoverProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [coords, setCoords] = useState({ top: 0, left: 0, side });
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();
  const t = getLabels(locale, labels);
  const resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);
  const label = triggerLabel ?? t.openPicker;

  const currentValue = controlledValue ?? innerValue;
  const isOpen = controlledOpen ?? innerOpen;
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | undefined>(undefined);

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

  const setOpen = useCallback(
    (next: boolean, restoreFocus = false) => {
      if (controlledOpen === undefined) setInnerOpen(next);
      onOpenChange?.(next);
      if (!next && restoreFocus) triggerRef.current?.focus();
    },
    [controlledOpen, onOpenChange],
  );

  const handleChange = (val: string, snap: ColorSnapshot) => {
    if (controlledValue === undefined) setInnerValue(val);
    onChange?.(val, snap);
  };

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const panelEl = panelRef.current;
    if (!triggerEl || !panelEl) return;
    const effectiveDir: ColorPickerDirection =
      resolvedDir ?? (getComputedStyle(triggerEl).direction === "rtl" ? "rtl" : "ltr");
    const pos = computePopoverPosition(
      triggerEl.getBoundingClientRect(),
      { width: panelEl.offsetWidth || 256, height: panelEl.offsetHeight || 280 },
      { width: window.innerWidth, height: window.innerHeight },
      { side, align, dir: effectiveDir },
    );
    setCoords(pos);
  }, [side, align, resolvedDir]);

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
    if (!isOpen || !rendered || closing) return;
    const panelEl = panelRef.current;
    if (!panelEl) return;
    const firstFocusable = panelEl.querySelector<HTMLElement>(
      'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"]), [role="slider"]:not([aria-disabled="true"])',
    );
    if (firstFocusable) firstFocusable.focus();
    else panelEl.focus();
  }, [isOpen, rendered, closing]);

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
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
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

  const renderContent = () => {
    if (children) return children;
    const common = {
      value: currentValue,
      onChange: handleChange,
      onChangeEnd,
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
        return (
          <ColorPicker
            {...common}
            enableAlpha={enableAlpha}
            contrastAgainst={contrastAgainst}
            recentColors={recentColors}
            onRecentColorsChange={onRecentColorsChange}
          />
        );
    }
  };

  return (
    <div ref={rootRef} dir={resolvedDir} className={cn("cp-popover-root", className)}>
      <button
        ref={triggerRef}
        type="button"
        data-slot="popover-trigger"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        aria-label={`${label}: ${currentValue}`}
        disabled={disabled}
        className="cp-popover-trigger"
        onClick={() => setOpen(!isOpen)}
      >
        <span className="cp-popover-trigger-swatch">
          <span className="cp-swatch-fill" style={{ backgroundColor: toSafeCssColor(currentValue) }} />
        </span>
        <span>{currentValue.toUpperCase()}</span>
        <svg
          aria-hidden="true"
          className="cp-popover-chevron"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {rendered && (
        <div
          ref={panelRef}
          id={dialogId}
          role="dialog"
          tabIndex={-1}
          dir={resolvedDir}
          aria-label={label}
          data-slot="popover-content"
          data-side={coords.side}
          data-closing={closing ? "true" : undefined}
          className="cp-popover-content"
          style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
        >
          {renderContent()}
        </div>
      )}
    </div>
  );
}
