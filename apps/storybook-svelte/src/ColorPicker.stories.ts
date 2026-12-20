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
    enableAlpha: { control: "boolean", description: "Show the alpha slider and emit `#RRGGBBAA`." },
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
