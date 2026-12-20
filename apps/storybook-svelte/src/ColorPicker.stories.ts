import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorInput,
  ColorPicker,
  ColorPickerPopover,
  CompactColorPicker,
  ContrastBadge,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "@blueheart0/color-picker-svelte";
import type { Meta, StoryObj } from "@storybook/svelte-vite";
import "@blueheart0/color-picker-core/styles.css";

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
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = { args: { value: "#336699" } };
export const WithAlpha: Story = { args: { value: "#FF000080", enableAlpha: true } };
export const WithRecentColors: Story = {
  args: { value: "#7CC800", recentColors: ["#7CC800", "#FF5733", "#3366FF", "#222222", "#FFFFFF"] },
};
export const Chrome: Story = {
  render: () => ({ Component: ChromeColorPicker as never, props: { value: "#336699CC", enableAlpha: true } }),
};
export const Compact: Story = {
  render: () => ({ Component: CompactColorPicker as never, props: { value: "#3B82F6" } }),
};
export const Circle: Story = {
  render: () => ({ Component: CircleColorPicker as never, props: { value: "#10B981" } }),
};
export const Swatches: Story = {
  render: () => ({ Component: SwatchesColorPicker as never, props: { value: "#8B5CF6" } }),
};
export const Slider: Story = {
  render: () => ({ Component: SliderColorPicker as never, props: { value: "#0EA5E9" } }),
};
export const Popover: Story = {
  render: () => ({
    Component: ColorPickerPopover as never,
    props: { value: "#6366F1", variant: "chrome", enableAlpha: true },
  }),
};
export const OceanTheme: Story = { args: { value: "#336699", theme: "ocean" } };
export const Disabled: Story = { args: { value: "#336699", enableAlpha: true, disabled: true } };

export const Wheel: Story = {
  render: () => ({
    Component: WheelColorPicker as never,
    props: { value: "#3B82F6", enableAlpha: true, contrastAgainst: "#FFFFFF" },
  }),
};

export const ColorInputField: Story = {
  render: () => ({
    Component: ColorInput as never,
    props: { value: "#10B981", name: "accent", clearable: true, copyable: true, contrastAgainst: "#FFFFFF" },
  }),
};

export const ContrastChecker: Story = {
  render: () => ({
    Component: ContrastBadge as never,
    props: { foreground: "#1D4ED8", background: "#FFFFFF" },
  }),
};

export const KoreanLocale: Story = {
  render: () => ({
    Component: WheelColorPicker as never,
    props: { value: "#6366F1", locale: "ko", enableAlpha: true, contrastAgainst: "#FFFFFF" },
  }),
};
