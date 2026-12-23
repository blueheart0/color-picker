import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorArea,
  ColorController,
  ColorInput,
  ColorPicker,
  ColorPickerPopover,
  type ColorPickerTheme,
  ColorSwatch,
  CompactColorPicker,
  ContrastBadge,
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
      options: ["en", "ko", "ja", "zh", "ar"],
      description: "Built-in ARIA labels & screen-reader color descriptions (EN/KO/JA/ZH/AR; AR auto-enables RTL).",
    },
    dir: {
      control: "inline-radio",
      options: ["ltr", "rtl"],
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
  render: () => {
    const [color, setColor] = useState("#336699CC");
    return <ChromeColorPicker value={color} onChange={setColor} enableAlpha />;
  },
};

export const Compact: Story = {
  render: () => {
    const [color, setColor] = useState("#3B82F6");
    return <CompactColorPicker value={color} onChange={setColor} />;
  },
};

export const Circle: Story = {
  render: () => {
    const [color, setColor] = useState("#10B981");
    return <CircleColorPicker value={color} onChange={setColor} />;
  },
};

export const Swatches: Story = {
  render: () => {
    const [color, setColor] = useState("#8B5CF6");
    return <SwatchesColorPicker value={color} onChange={setColor} />;
  },
};

export const Slider: Story = {
  render: () => {
    const [color, setColor] = useState("#0EA5E9");
    return <SliderColorPicker value={color} onChange={setColor} />;
  },
};

export const Popover: Story = {
  render: () => {
    const [color, setColor] = useState("#6366F1");
    return (
      <div className="flex flex-wrap gap-3">
        <ColorPickerPopover value={color} onChange={setColor} variant="chrome" enableAlpha />
        <ColorPickerPopover value={color} onChange={setColor} variant="wheel" enableAlpha />
        <ColorPickerPopover value={color} onChange={setColor} variant="circle" />
        <ColorPickerPopover value={color} onChange={setColor} variant="swatches" />
      </div>
    );
  },
};

export const CustomComposed: Story = {
  render: () => {
    const controller = useMemo(() => new ColorController("#EC4899"), []);
    const [snap, setSnap] = useState(controller.snapshot);
    useEffect(() => controller.subscribe(setSnap), [controller]);
    return (
      <div className="cp-root">
        <ColorArea hsva={snap.hsva} hex={snap.hex} onChange={(s, v) => controller.setSV(s, v)} />
        <div className="cp-row">
          <ColorSwatch color={snap.hex} circle />
          <HueSlider hue={snap.hsva.h} onChange={(h) => controller.setHue(h)} />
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
  render: () => (
    <div className="flex flex-wrap justify-center gap-4">
      {(["neutral", "ocean", "emerald", "amber", "rose"] as const).map((t) => (
        <div key={t} className="space-y-1.5">
          <p className="text-center text-xs font-medium capitalize text-muted-foreground">{t}</p>
          <ColorPicker defaultValue="#336699" theme={t} />
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { defaultValue: "#336699", enableAlpha: true, disabled: true } };

export const Wheel: Story = {
  render: () => {
    const [color, setColor] = useState("#3B82F6");
    return <WheelColorPicker value={color} onChange={setColor} enableAlpha contrastAgainst="#FFFFFF" />;
  },
};

export const ColorInputField: Story = {
  render: () => {
    const [color, setColor] = useState("#10B981");
    return (
      <div className="space-y-3">
        <ColorInput value={color} onChange={setColor} name="accent" clearable copyable contrastAgainst="#FFFFFF" />
        <p className="font-mono text-xs text-muted-foreground">Form value: {color || "(empty)"}</p>
      </div>
    );
  },
};

export const ContrastChecker: Story = {
  render: () => {
    const [color, setColor] = useState("#1D4ED8");
    return (
      <div className="space-y-2">
        <ColorPicker value={color} onChange={setColor} contrastAgainst="#FFFFFF" />
        <ContrastBadge foreground={color} background="#09090B" />
      </div>
    );
  },
};

export const OklchOutput: Story = {
  render: () => {
    const [color, setColor] = useState("oklch(0.623 0.188 259.8)");
    return (
      <div className="space-y-3">
        <ChromeColorPicker value={color} onChange={setColor} outputFormat="oklch" defaultFormat="oklch" enableAlpha />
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

export const ArabicRtlLocale: Story = {
  render: () => {
    const [color, setColor] = useState("#10B981CC");
    return <ChromeColorPicker value={color} onChange={setColor} locale="ar" enableAlpha contrastAgainst="#FFFFFF" />;
  },
};
