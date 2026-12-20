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
} from "@blueheart0/color-picker-vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import "@blueheart0/color-picker-core/styles.css";
import { ref } from "vue";

const meta: Meta = {
  title: "ColorPicker",
  component: ColorPicker as never,
  tags: ["autodocs"],
  argTypes: {
    modelValue: { control: "color", description: "`v-model` color (`#RRGGBB` / `#RRGGBBAA`)." },
    enableAlpha: { control: "boolean", description: "Show the alpha slider and alpha (%) channel input." },
    disabled: { control: "boolean", description: "Disable all interactions." },
    theme: {
      control: "select",
      options: ["neutral", "ocean", "emerald", "amber", "rose"],
      description: "Built-in border/ring accent preset.",
    },
    recentColors: { control: "object", description: "Swatches shown under the inputs (`v-model:recent-colors`)." },
  },
};

export default meta;
type Story = StoryObj;

const stateful = (initial: string) => (args: Record<string, unknown>) => ({
  components: { ColorPicker },
  setup() {
    const color = ref(initial);
    const recent = ref<string[]>((args.recentColors as string[]) ?? []);
    return { args, color, recent };
  },
  template: `<div class="space-y-3">
    <ColorPicker v-bind="args" v-model="color" v-model:recent-colors="recent" />
    <p class="text-center font-mono text-sm">{{ color }}</p>
  </div>`,
});

export const Default: Story = { args: { modelValue: "#336699" }, render: stateful("#336699") };
export const WithAlpha: Story = { args: { enableAlpha: true }, render: stateful("#FF000080") };
export const WithRecentColors: Story = {
  args: { recentColors: ["#7CC800", "#FF5733", "#3366FF", "#222222", "#FFFFFF"] },
  render: stateful("#7CC800"),
};
export const Chrome: Story = {
  render: () => ({
    components: { ChromeColorPicker },
    setup: () => ({ color: ref("#336699CC") }),
    template: `<ChromeColorPicker v-model="color" enable-alpha />`,
  }),
};
export const Compact: Story = {
  render: () => ({
    components: { CompactColorPicker },
    setup: () => ({ color: ref("#3B82F6") }),
    template: `<CompactColorPicker v-model="color" />`,
  }),
};
export const Circle: Story = {
  render: () => ({
    components: { CircleColorPicker },
    setup: () => ({ color: ref("#10B981") }),
    template: `<CircleColorPicker v-model="color" />`,
  }),
};
export const Swatches: Story = {
  render: () => ({
    components: { SwatchesColorPicker },
    setup: () => ({ color: ref("#8B5CF6") }),
    template: `<SwatchesColorPicker v-model="color" />`,
  }),
};
export const Slider: Story = {
  render: () => ({
    components: { SliderColorPicker },
    setup: () => ({ color: ref("#0EA5E9") }),
    template: `<SliderColorPicker v-model="color" />`,
  }),
};
export const Popover: Story = {
  render: () => ({
    components: { ColorPickerPopover },
    setup: () => ({ color: ref("#6366F1") }),
    template: `<div class="flex flex-wrap gap-3">
      <ColorPickerPopover v-model="color" variant="chrome" enable-alpha />
      <ColorPickerPopover v-model="color" variant="circle" />
      <ColorPickerPopover v-model="color" variant="swatches" />
    </div>`,
  }),
};
export const Controlled: Story = {
  args: { recentColors: ["#7C3AED", "#0EA5E9", "#10B981"] },
  render: stateful("#7C3AED"),
};
export const Themes: Story = {
  render: () => ({
    components: { ColorPicker },
    setup() {
      return { themes: ["neutral", "ocean", "emerald", "amber", "rose"] as const };
    },
    template: `<div class="flex flex-wrap justify-center gap-4">
      <div v-for="t in themes" :key="t" class="space-y-1.5">
        <p class="text-center text-xs font-medium capitalize text-muted-foreground">{{ t }}</p>
        <ColorPicker default-value="#336699" :theme="t" />
      </div>
    </div>`,
  }),
};
export const Disabled: Story = { args: { modelValue: "#336699", enableAlpha: true, disabled: true } };

export const Wheel: Story = {
  render: () => ({
    components: { WheelColorPicker },
    setup: () => ({ color: ref("#3B82F6") }),
    template: `<WheelColorPicker v-model="color" enable-alpha contrast-against="#FFFFFF" />`,
  }),
};

export const ColorInputField: Story = {
  render: () => ({
    components: { ColorInput },
    setup: () => ({ color: ref("#10B981") }),
    template: `<ColorInput v-model="color" name="accent" clearable copyable contrast-against="#FFFFFF" />`,
  }),
};

export const ContrastChecker: Story = {
  render: () => ({
    components: { ColorPicker, ContrastBadge },
    setup: () => ({ color: ref("#1D4ED8") }),
    template: `<div class="space-y-2">
      <ColorPicker v-model="color" contrast-against="#FFFFFF" />
      <ContrastBadge :foreground="color" background="#09090B" />
    </div>`,
  }),
};

export const KoreanLocale: Story = {
  render: () => ({
    components: { WheelColorPicker },
    setup: () => ({ color: ref("#6366F1") }),
    template: `<WheelColorPicker v-model="color" locale="ko" enable-alpha contrast-against="#FFFFFF" />`,
  }),
};
