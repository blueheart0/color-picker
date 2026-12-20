import {
  type ColorPickerTheme,
  type ColorPickerVariant,
  computePopoverPosition,
  type PopoverAlign,
  type PopoverSide,
  type SwatchGroup,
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
} from "./pickers";

export interface ColorPickerPopoverProps {
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: ColorPickerVariant;
  enableAlpha?: boolean;
  disabled?: boolean;
  theme?: ColorPickerTheme;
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
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  variant = "default",
  enableAlpha = false,
  disabled = false,
  theme = "neutral",
  recentColors = [],
  onRecentColorsChange,
  colors,
  groups,
  side = "bottom",
  align = "start",
  triggerLabel = "Pick color",
  className,
  children,
}: ColorPickerPopoverProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [coords, setCoords] = useState({ top: 0, left: 0, side });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();

  const currentValue = controlledValue ?? innerValue;
  const isOpen = controlledOpen ?? innerOpen;

  const setOpen = useCallback(
    (next: boolean, restoreFocus = false) => {
      if (controlledOpen === undefined) setInnerOpen(next);
      onOpenChange?.(next);
      if (!next && restoreFocus) triggerRef.current?.focus();
    },
    [controlledOpen, onOpenChange],
  );

  const handleChange = (hex: string) => {
    if (controlledValue === undefined) setInnerValue(hex);
    onChange?.(hex);
  };

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const panelEl = panelRef.current;
    if (!triggerEl || !panelEl) return;
    const pos = computePopoverPosition(
      triggerEl.getBoundingClientRect(),
      { width: panelEl.offsetWidth || 256, height: panelEl.offsetHeight || 280 },
      { width: window.innerWidth, height: window.innerHeight },
      { side, align },
    );
    setCoords(pos);
  }, [side, align]);

  useLayoutEffect(() => {
    const panelEl = panelRef.current;
    if (!isOpen || !panelEl) return;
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
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;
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
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, setOpen, updatePosition]);

  const renderContent = () => {
    if (children) return children;
    switch (variant) {
      case "chrome":
        return (
          <ChromeColorPicker
            value={currentValue}
            onChange={handleChange}
            enableAlpha={enableAlpha}
            theme={theme}
            disabled={disabled}
          />
        );
      case "compact":
        return (
          <CompactColorPicker
            value={currentValue}
            onChange={handleChange}
            colors={colors}
            theme={theme}
            disabled={disabled}
          />
        );
      case "circle":
        return (
          <CircleColorPicker
            value={currentValue}
            onChange={handleChange}
            colors={colors}
            theme={theme}
            disabled={disabled}
          />
        );
      case "swatches":
        return (
          <SwatchesColorPicker
            value={currentValue}
            onChange={handleChange}
            groups={groups}
            theme={theme}
            disabled={disabled}
          />
        );
      case "slider":
        return <SliderColorPicker value={currentValue} onChange={handleChange} theme={theme} disabled={disabled} />;
      default:
        return (
          <ColorPicker
            value={currentValue}
            onChange={handleChange}
            enableAlpha={enableAlpha}
            theme={theme}
            disabled={disabled}
            recentColors={recentColors}
            onRecentColorsChange={onRecentColorsChange}
          />
        );
    }
  };

  return (
    <div className={cn("cp-popover-root", className)}>
      <button
        ref={triggerRef}
        type="button"
        data-slot="popover-trigger"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        aria-label={`${triggerLabel}: ${currentValue}`}
        disabled={disabled}
        className="cp-popover-trigger"
        onClick={() => setOpen(!isOpen)}
      >
        <span className="cp-popover-trigger-swatch">
          <span className="cp-swatch-fill" style={{ background: currentValue }} />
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

      {isOpen && (
        <div
          ref={panelRef}
          id={dialogId}
          role="dialog"
          aria-label={triggerLabel}
          data-slot="popover-content"
          data-side={coords.side}
          className="cp-popover-content"
          style={{ top: `${coords.top}px`, left: `${coords.left}px` }}
        >
          {renderContent()}
        </div>
      )}
    </div>
  );
}
