import { ColorPicker, type ColorPickerTheme } from "@blueheart0/color-picker-react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import "@blueheart0/color-picker-core/styles.css";
import { useState } from "react";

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
    onChange: { action: "change", description: "Called on every change with the hex string." },
    onRecentColorsChange: { action: "recent", description: "Called with the updated recent list after a commit." },
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultValue: "#336699" } };

export const WithAlpha: Story = { args: { defaultValue: "#FF000080", enableAlpha: true } };

export const WithRecentColors: Story = {
  args: { defaultValue: "#7CC800", recentColors: ["#7CC800", "#FF5733", "#3366FF", "#222222", "#FFFFFF"] },
};

/** Controlled, with recent colors collected as you pick. */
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
