import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorArea,
  ColorController,
  ColorInput,
  ColorPicker,
  type ColorPickerDirection,
  type ColorPickerLocale,
  ColorPickerPopover,
  type ColorPickerTheme,
  ColorSwatch,
  CompactColorPicker,
  ContrastBadge,
  getLocaleDirection,
  HueSlider,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "@blueheart0/color-picker-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import "@blueheart0/color-picker-core/styles.css";
import { useEffect, useMemo, useState } from "react";

const meta = {
  title: "ColorPicker",
  component: ColorPicker,
  tags: ["autodocs"],
  argTypes: {
    value: { control: "color", description: "Controlled color (`#RRGGBB` / `#RRGGBBAA`)." },
    defaultValue: { control: "color", description: "Initial color when uncontrolled." },
    enableAlpha: { control: "boolean", description: "Show the alpha slider and alpha (%) channel input." },
    disabled: { control: "boolean", description: "Disable all interactions." },
    theme: {
      control: "select",
      options: ["neutral", "ocean", "emerald", "amber", "rose"] satisfies ColorPickerTheme[],
      description: "Built-in border/ring accent preset.",
    },
    recentColors: { control: "object", description: "Swatches shown under the inputs." },
    onChange: { action: "change", description: "Called on every change with the formatted string." },
    onChangeEnd: { action: "changeEnd", description: "Called when an interaction commits." },
    onRecentColorsChange: { action: "recent", description: "Called with the updated recent list after a commit." },
    outputFormat: {
      control: "select",
      options: ["hex", "rgb", "hsl", "oklch"],
      description: "Format passed to `onChange` / `onChangeEnd` / hidden input.",
    },
    locale: {
      control: "inline-radio",
      options: ["en", "ko", "ja", "zh", "ar"] satisfies ColorPickerLocale[],
      description: "Built-in ARIA labels & screen-reader color descriptions (EN/KO/JA/ZH/AR; AR auto-enables RTL).",
    },
    dir: {
      control: "inline-radio",
      options: ["ltr", "rtl"] satisfies ColorPickerDirection[],
      description: 'Explicit text/layout direction override (defaults to RTL for `locale="ar"`).',
    },
    contrastAgainst: { control: "color", description: "Renders a real-time WCAG contrast badge against this color." },
    name: { control: "text", description: "Hidden form input name." },
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultValue: "#336699" } };

export const WithAlpha: Story = { args: { defaultValue: "#FF000080", enableAlpha: true } };

export const WithRecentColors: Story = {
  args: { defaultValue: "#7CC800", recentColors: ["#7CC800", "#FF5733", "#3366FF", "#222222", "#FFFFFF"] },
};

export const Chrome: Story = {
  render: (args) => {
    const [color, setColor] = useState("#336699CC");
    return (
      <ChromeColorPicker
        value={color}
        onChange={setColor}
        enableAlpha={args.enableAlpha ?? true}
        disabled={args.disabled}
        theme={args.theme}
        locale={args.locale}
        dir={args.dir}
        contrastAgainst={args.contrastAgainst}
      />
    );
  },
};

export const Compact: Story = {
  render: (args) => {
    const [color, setColor] = useState("#3B82F6");
    return (
      <CompactColorPicker
        value={color}
        onChange={setColor}
        disabled={args.disabled}
        theme={args.theme}
        locale={args.locale}
        dir={args.dir}
      />
    );
  },
};

export const Circle: Story = {
  render: (args) => {
    const [color, setColor] = useState("#10B981");
    return (
      <CircleColorPicker
        value={color}
        onChange={setColor}
        disabled={args.disabled}
        theme={args.theme}
        locale={args.locale}
        dir={args.dir}
      />
    );
  },
};

export const Swatches: Story = {
  render: (args) => {
    const [color, setColor] = useState("#8B5CF6");
    return (
      <SwatchesColorPicker
        value={color}
        onChange={setColor}
        disabled={args.disabled}
        theme={args.theme}
        locale={args.locale}
        dir={args.dir}
      />
    );
  },
};

export const Slider: Story = {
  render: (args) => {
    const [color, setColor] = useState("#0EA5E9");
    return (
      <SliderColorPicker
        value={color}
        onChange={setColor}
        disabled={args.disabled}
        theme={args.theme}
        locale={args.locale}
        dir={args.dir}
      />
    );
  },
};

export const Popover: Story = {
  render: (args) => {
    const [color, setColor] = useState("#6366F1");
    return (
      <div className="flex flex-wrap gap-3">
        <ColorPickerPopover
          value={color}
          onChange={setColor}
          variant="chrome"
          enableAlpha
          disabled={args.disabled}
          theme={args.theme}
          locale={args.locale}
          dir={args.dir}
        />
        <ColorPickerPopover
          value={color}
          onChange={setColor}
          variant="wheel"
          enableAlpha
          disabled={args.disabled}
          theme={args.theme}
          locale={args.locale}
          dir={args.dir}
        />
        <ColorPickerPopover
          value={color}
          onChange={setColor}
          variant="circle"
          disabled={args.disabled}
          theme={args.theme}
          locale={args.locale}
          dir={args.dir}
        />
        <ColorPickerPopover
          value={color}
          onChange={setColor}
          variant="swatches"
          disabled={args.disabled}
          theme={args.theme}
          locale={args.locale}
          dir={args.dir}
        />
      </div>
    );
  },
};

export const CustomComposed: Story = {
  render: (args) => {
    const controller = useMemo(() => new ColorController("#EC4899"), []);
    const [snap, setSnap] = useState(controller.snapshot);
    useEffect(() => controller.subscribe(setSnap), [controller]);
    const resolvedDir = args.dir ?? (getLocaleDirection(args.locale) === "rtl" ? "rtl" : undefined);
    return (
      <div
        className="cp-root"
        data-theme={args.theme ?? "neutral"}
        data-disabled={args.disabled ? "true" : undefined}
        dir={resolvedDir}
      >
        <ColorArea
          hsva={snap.hsva}
          hex={snap.hex}
          disabled={args.disabled}
          locale={args.locale}
          onChange={(s, v) => controller.setSV(s, v)}
        />
        <div className="cp-row">
          <ColorSwatch color={snap.hex} circle />
          <HueSlider
            hue={snap.hsva.h}
            disabled={args.disabled}
            locale={args.locale}
            onChange={(h) => controller.setHue(h)}
          />
        </div>
        <div className="text-center font-mono text-xs">{snap.hex}</div>
      </div>
    );
  },
};

export const Controlled: Story = {
  render: (args) => {
    const [color, setColor] = useState("#7C3AED");
    const [recent, setRecent] = useState<string[]>(["#7C3AED", "#0EA5E9", "#10B981"]);
    return (
      <div className="space-y-3">
        <ColorPicker
          {...args}
          value={color}
          onChange={setColor}
          recentColors={recent}
          onRecentColorsChange={setRecent}
        />
        <p className="text-center font-mono text-sm">{color}</p>
      </div>
    );
  },
};

export const Themes: Story = {
  render: (args) => (
    <div className="flex flex-wrap justify-center gap-4">
      {(["neutral", "ocean", "emerald", "amber", "rose"] as const).map((t) => (
        <div key={t} className="space-y-1.5">
          <p className="text-center text-xs font-medium capitalize text-muted-foreground">{t}</p>
          <ColorPicker defaultValue="#336699" theme={t} locale={args.locale} dir={args.dir} />
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { defaultValue: "#336699", enableAlpha: true, disabled: true } };

export const Wheel: Story = {
  render: (args) => {
    const [color, setColor] = useState("#3B82F6");
    return (
      <WheelColorPicker
        value={color}
        onChange={setColor}
        enableAlpha={args.enableAlpha ?? true}
        disabled={args.disabled}
        theme={args.theme}
        locale={args.locale}
        dir={args.dir}
        contrastAgainst={args.contrastAgainst ?? "#FFFFFF"}
      />
    );
  },
};

export const ColorInputField: Story = {
  render: (args) => {
    const [color, setColor] = useState("#10B981");
    return (
      <div className="space-y-3">
        <ColorInput
          value={color}
          onChange={setColor}
          name="accent"
          clearable
          copyable
          disabled={args.disabled}
          theme={args.theme}
          locale={args.locale}
          dir={args.dir}
          contrastAgainst={args.contrastAgainst ?? "#FFFFFF"}
        />
        <p className="font-mono text-xs text-muted-foreground">Form value: {color || "(empty)"}</p>
      </div>
    );
  },
};

export const ContrastChecker: Story = {
  render: (args) => {
    const [color, setColor] = useState("#1D4ED8");
    return (
      <div className="space-y-2">
        <ColorPicker
          value={color}
          onChange={setColor}
          theme={args.theme}
          locale={args.locale}
          dir={args.dir}
          contrastAgainst="#FFFFFF"
        />
        <ContrastBadge foreground={color} background="#09090B" locale={args.locale} dir={args.dir} />
      </div>
    );
  },
};

export const OklchOutput: Story = {
  render: (args) => {
    const [color, setColor] = useState("oklch(0.623 0.188 259.8)");
    return (
      <div className="space-y-3">
        <ChromeColorPicker
          value={color}
          onChange={setColor}
          outputFormat="oklch"
          defaultFormat="oklch"
          enableAlpha
          theme={args.theme}
          locale={args.locale}
          dir={args.dir}
        />
        <p className="text-center font-mono text-xs">{color}</p>
      </div>
    );
  },
};

export const KoreanLocale: Story = {
  render: () => {
    const [color, setColor] = useState("#6366F1");
    return <WheelColorPicker value={color} onChange={setColor} locale="ko" enableAlpha contrastAgainst="#FFFFFF" />;
  },
};

export const JapaneseLocale: Story = {
  render: () => {
    const [color, setColor] = useState("#E11D48");
    return <ColorPicker value={color} onChange={setColor} locale="ja" enableAlpha contrastAgainst="#FFFFFF" />;
  },
};

export const ChineseLocale: Story = {
  render: () => {
    const [color, setColor] = useState("#0EA5E9");
    return (
      <ColorInput
        value={color}
        onChange={setColor}
        locale="zh"
        enableAlpha
        clearable
        copyable
        contrastAgainst="#FFFFFF"
      />
    );
  },
};

export const ArabicRtlLocale: Story = {
  render: () => {
    const [color, setColor] = useState("#10B981CC");
    return <ChromeColorPicker value={color} onChange={setColor} locale="ar" enableAlpha contrastAgainst="#FFFFFF" />;
  },
};

export const RtlPopoverAndInput: Story = {
  render: () => {
    const [color, setColor] = useState("#0F766E");
    return (
      <div className="flex flex-col items-end gap-4">
        <ColorInput
          value={color}
          onChange={setColor}
          locale="ar"
          enableAlpha
          clearable
          copyable
          contrastAgainst="#FFFFFF"
        />
        <div className="flex flex-wrap gap-3">
          <ColorPickerPopover value={color} onChange={setColor} locale="ar" variant="chrome" enableAlpha />
          <ColorPickerPopover value={color} onChange={setColor} locale="ar" dir="ltr" variant="wheel" enableAlpha />
        </div>
      </div>
    );
  },
};
