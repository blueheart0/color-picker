import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorArea,
  ColorController,
  ColorInput,
  ColorPicker,
  ColorPickerPopover,
  ColorSwatch,
  CompactColorPicker,
  ContrastBadge,
  HueSlider,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "@blueheart0/color-picker-vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import "@blueheart0/color-picker-core/styles.css";
import { onBeforeUnmount, ref } from "vue";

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
    outputFormat: {
      control: "select",
      options: ["hex", "rgb", "hsl", "oklch"],
      description: "Format passed to `v-model` updates and hidden input.",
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
  render: (args) => ({
    components: { ChromeColorPicker },
    setup: () => ({ args, color: ref("#336699CC") }),
    template: `<ChromeColorPicker v-model="color" :locale="args.locale" enable-alpha />`,
  }),
};
export const Compact: Story = {
  render: (args) => ({
    components: { CompactColorPicker },
    setup: () => ({ args, color: ref("#3B82F6") }),
    template: `<CompactColorPicker v-model="color" :locale="args.locale" />`,
  }),
};
export const Circle: Story = {
  render: (args) => ({
    components: { CircleColorPicker },
    setup: () => ({ args, color: ref("#10B981") }),
    template: `<CircleColorPicker v-model="color" :locale="args.locale" />`,
  }),
};
export const Swatches: Story = {
  render: (args) => ({
    components: { SwatchesColorPicker },
    setup: () => ({ args, color: ref("#8B5CF6") }),
    template: `<SwatchesColorPicker v-model="color" :locale="args.locale" />`,
  }),
};
export const Slider: Story = {
  render: (args) => ({
    components: { SliderColorPicker },
    setup: () => ({ args, color: ref("#0EA5E9") }),
    template: `<SliderColorPicker v-model="color" :locale="args.locale" />`,
  }),
};
export const Popover: Story = {
  render: (args) => ({
    components: { ColorPickerPopover },
    setup: () => ({ args, color: ref("#6366F1") }),
    template: `<div class="flex flex-wrap gap-3">
      <ColorPickerPopover v-model="color" :locale="args.locale" variant="chrome" enable-alpha />
      <ColorPickerPopover v-model="color" :locale="args.locale" variant="wheel" enable-alpha />
      <ColorPickerPopover v-model="color" :locale="args.locale" variant="circle" />
      <ColorPickerPopover v-model="color" :locale="args.locale" variant="swatches" />
    </div>`,
  }),
};
export const CustomComposed: Story = {
  render: (args) => ({
    components: { ColorArea, ColorSwatch, HueSlider },
    setup() {
      const controller = new ColorController("#EC4899");
      const snap = ref(controller.snapshot);
      const off = controller.subscribe((s) => {
        snap.value = s;
      });
      onBeforeUnmount(off);
      return { args, snap, controller };
    },
    template: `<div class="cp-root">
      <ColorArea :hsva="snap.hsva" :hex="snap.hex" :locale="args.locale" @change="(s, v) => controller.setSV(s, v)" />
      <div class="cp-row">
        <ColorSwatch :color="snap.hex" circle />
        <HueSlider :hue="snap.hsva.h" :locale="args.locale" @change="(h) => controller.setHue(h)" />
      </div>
      <div class="text-center font-mono text-xs">{{ snap.hex }}</div>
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
  render: (args) => ({
    components: { WheelColorPicker },
    setup: () => ({ args, color: ref("#3B82F6") }),
    template: `<WheelColorPicker v-model="color" :locale="args.locale" enable-alpha contrast-against="#FFFFFF" />`,
  }),
};

export const ColorInputField: Story = {
  render: (args) => ({
    components: { ColorInput },
    setup: () => ({ args, color: ref("#10B981") }),
    template: `<ColorInput v-model="color" :locale="args.locale" name="accent" clearable copyable contrast-against="#FFFFFF" />`,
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

export const OklchOutput: Story = {
  render: () => ({
    components: { ChromeColorPicker },
    setup: () => ({ color: ref("oklch(0.623 0.188 259.8)") }),
    template: `<div class="space-y-3">
      <ChromeColorPicker v-model="color" output-format="oklch" default-format="oklch" enable-alpha />
      <p class="text-center font-mono text-xs">{{ color }}</p>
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

export const ArabicRtlLocale: Story = {
  render: () => ({
    components: { ChromeColorPicker },
    setup: () => ({ color: ref("#10B981CC") }),
    template: `<ChromeColorPicker v-model="color" locale="ar" enable-alpha contrast-against="#FFFFFF" />`,
  }),
};
