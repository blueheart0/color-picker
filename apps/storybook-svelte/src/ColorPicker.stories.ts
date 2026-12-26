import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorInput,
  ColorPicker,
  CompactColorPicker,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "@blueheart0/color-picker-svelte";
import type { Meta, StoryObj } from "@storybook/svelte-vite";
import "@blueheart0/color-picker-core/styles.css";
import StoryDemos from "./StoryDemos.svelte";

const meta: Meta = {
  title: "ColorPicker",
  // The component uses Svelte 4 syntax (works in 4 and 5), which Svelte 5 types as a legacy class.
  component: ColorPicker as never,
  tags: ["autodocs"],
  argTypes: {
    value: { control: "color", description: "Bindable color (`#RRGGBB` / `#RRGGBBAA`)." },
    enableAlpha: { control: "boolean", description: "Show the alpha slider and alpha (%) channel input." },
    disabled: { control: "boolean", description: "Disable all interactions." },
    theme: {
      control: "select",
      options: ["neutral", "ocean", "emerald", "amber", "rose"],
      description: "Built-in border/ring accent preset.",
    },
    recentColors: { control: "object", description: "Swatches shown under the inputs (bindable)." },
    outputFormat: {
      control: "select",
      options: ["hex", "rgb", "hsl", "oklch"],
      description: "Format passed to onChange / onChangeEnd / hidden input.",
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
};

export default meta;
type Story = StoryObj;
type DemoMode =
  "popover" | "custom" | "controlled" | "themes" | "contrast" | "oklch" | "color-input" | "rtl-popover-input";

const sharedProps = (args: Record<string, unknown>) => ({
  locale: args.locale,
  dir: args.dir,
  theme: args.theme,
  disabled: args.disabled,
});

const demo = (mode: DemoMode) => (args: Record<string, unknown>) => ({
  Component: StoryDemos as never,
  props: { mode, recentColors: args.recentColors, ...sharedProps(args) },
});

export const Default: Story = { args: { value: "#336699" } };
export const WithAlpha: Story = { args: { value: "#FF000080", enableAlpha: true } };
export const WithRecentColors: Story = {
  args: { value: "#7CC800", recentColors: ["#7CC800", "#FF5733", "#3366FF", "#222222", "#FFFFFF"] },
};
export const Chrome: Story = {
  render: (args) => ({
    Component: ChromeColorPicker as never,
    props: { value: "#336699CC", enableAlpha: true, contrastAgainst: args.contrastAgainst, ...sharedProps(args) },
  }),
};
export const Compact: Story = {
  render: (args) => ({ Component: CompactColorPicker as never, props: { value: "#3B82F6", ...sharedProps(args) } }),
};
export const Circle: Story = {
  render: (args) => ({ Component: CircleColorPicker as never, props: { value: "#10B981", ...sharedProps(args) } }),
};
export const Swatches: Story = {
  render: (args) => ({ Component: SwatchesColorPicker as never, props: { value: "#8B5CF6", ...sharedProps(args) } }),
};
export const Slider: Story = {
  render: (args) => ({ Component: SliderColorPicker as never, props: { value: "#0EA5E9", ...sharedProps(args) } }),
};
export const Popover: Story = { render: demo("popover") };
export const CustomComposed: Story = { render: demo("custom") };
export const Controlled: Story = {
  args: { recentColors: ["#7C3AED", "#0EA5E9", "#10B981"] },
  render: demo("controlled"),
};
export const Themes: Story = { render: demo("themes") };
export const Disabled: Story = { args: { value: "#336699", enableAlpha: true, disabled: true } };
export const Wheel: Story = {
  render: (args) => ({
    Component: WheelColorPicker as never,
    props: { value: "#3B82F6", enableAlpha: true, contrastAgainst: "#FFFFFF", ...sharedProps(args) },
  }),
};
export const ColorInputField: Story = { render: demo("color-input") };
export const ContrastChecker: Story = { render: demo("contrast") };
export const OklchOutput: Story = { render: demo("oklch") };
export const KoreanLocale: Story = {
  render: () => ({
    Component: WheelColorPicker as never,
    props: { value: "#6366F1", locale: "ko", enableAlpha: true, contrastAgainst: "#FFFFFF" },
  }),
};
export const JapaneseLocale: Story = {
  render: () => ({
    Component: ColorPicker as never,
    props: { value: "#E11D48", locale: "ja", enableAlpha: true, contrastAgainst: "#FFFFFF" },
  }),
};
export const ChineseLocale: Story = {
  render: () => ({
    Component: ColorInput as never,
    props: {
      value: "#0EA5E9",
      locale: "zh",
      enableAlpha: true,
      clearable: true,
      copyable: true,
      contrastAgainst: "#FFFFFF",
    },
  }),
};
export const ArabicRtlLocale: Story = {
  render: () => ({
    Component: ChromeColorPicker as never,
    props: { value: "#10B981CC", locale: "ar", enableAlpha: true, contrastAgainst: "#FFFFFF" },
  }),
};
export const RtlPopoverAndInput: Story = { render: demo("rtl-popover-input") };
