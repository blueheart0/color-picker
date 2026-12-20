import { ColorPicker } from "@blueheart0/color-picker-svelte";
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
export const Controlled: Story = {
  args: { value: "#7C3AED", recentColors: ["#7C3AED", "#0EA5E9", "#10B981"] },
};
export const OceanTheme: Story = { args: { value: "#336699", theme: "ocean" } };
export const Disabled: Story = { args: { value: "#336699", enableAlpha: true, disabled: true } };
