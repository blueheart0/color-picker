import {
  ChromeColorPicker,
  CircleColorPicker,
  ColorArea,
  ColorController,
  ColorInput,
  ColorPicker,
  type ColorPickerLocale,
  ColorPickerPopover,
  ColorSwatch,
  CompactColorPicker,
  ContrastBadge,
  getLocaleDirection,
  HueSlider,
  SliderColorPicker,
  SwatchesColorPicker,
  WheelColorPicker,
} from "@blueheart0/color-picker-vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import "@blueheart0/color-picker-core/styles.css";
import { onBeforeUnmount, ref, watch } from "vue";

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
    const modelValue = () => (typeof args.modelValue === "string" ? args.modelValue : initial);
    const color = ref(modelValue());
    watch(modelValue, (next) => {
      color.value = next;
    });
    const recent = ref<string[]>((args.recentColors as string[]) ?? []);
    return { args, color, recent };
  },
  template: `<div class="space-y-3">
    <ColorPicker v-bind="args" v-model="color" v-model:recent-colors="recent" />
    <p class="text-center font-mono text-sm">{{ color }}</p>
  </div>`,
});

export const Default: Story = { args: { modelValue: "#336699" }, render: stateful("#336699") };
export const WithAlpha: Story = { args: { modelValue: "#FF000080", enableAlpha: true }, render: stateful("#FF000080") };
export const WithRecentColors: Story = {
  args: { recentColors: ["#7CC800", "#FF5733", "#3366FF", "#222222", "#FFFFFF"] },
  render: stateful("#7CC800"),
};
export const Chrome: Story = {
  render: (args) => ({
    components: { ChromeColorPicker },
    setup: () => ({ args, color: ref("#336699CC") }),
    template: `<ChromeColorPicker v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" :contrast-against="args.contrastAgainst" enable-alpha />`,
  }),
};
export const Compact: Story = {
  render: (args) => ({
    components: { CompactColorPicker },
    setup: () => ({ args, color: ref("#3B82F6") }),
    template: `<CompactColorPicker v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" />`,
  }),
};
export const Circle: Story = {
  render: (args) => ({
    components: { CircleColorPicker },
    setup: () => ({ args, color: ref("#10B981") }),
    template: `<CircleColorPicker v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" />`,
  }),
};
export const Swatches: Story = {
  render: (args) => ({
    components: { SwatchesColorPicker },
    setup: () => ({ args, color: ref("#8B5CF6") }),
    template: `<SwatchesColorPicker v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" />`,
  }),
};
export const Slider: Story = {
  render: (args) => ({
    components: { SliderColorPicker },
    setup: () => ({ args, color: ref("#0EA5E9") }),
    template: `<SliderColorPicker v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" />`,
  }),
};
export const Popover: Story = {
  render: (args) => ({
    components: { ColorPickerPopover },
    setup: () => ({ args, color: ref("#6366F1") }),
    template: `<div class="flex flex-wrap gap-3">
      <ColorPickerPopover v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" variant="chrome" enable-alpha />
      <ColorPickerPopover v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" variant="wheel" enable-alpha />
      <ColorPickerPopover v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" variant="circle" />
      <ColorPickerPopover v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" variant="swatches" />
    </div>`,
  }),
};
export const CustomComposed: Story = {
  render: (args: Record<string, unknown>) => ({
    components: { ColorArea, ColorSwatch, HueSlider },
    setup() {
      const controller = new ColorController("#EC4899");
      const snap = ref(controller.snapshot);
      const off = controller.subscribe((s) => {
        snap.value = s;
      });
      onBeforeUnmount(off);
      const resolvedDir =
        args.dir ?? (getLocaleDirection(args.locale as ColorPickerLocale | undefined) === "rtl" ? "rtl" : undefined);
      return { args, snap, controller, resolvedDir };
    },
    template: `<div class="cp-root" :data-theme="args.theme ?? 'neutral'" :data-disabled="args.disabled ? 'true' : undefined" :dir="resolvedDir">
      <ColorArea :hsva="snap.hsva" :hex="snap.hex" :locale="args.locale" :disabled="args.disabled" @change="(s, v) => controller.setSV(s, v)" />
      <div class="cp-row">
        <ColorSwatch :color="snap.hex" circle />
        <HueSlider :hue="snap.hsva.h" :locale="args.locale" :disabled="args.disabled" @change="(h) => controller.setHue(h)" />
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
  render: (args) => ({
    components: { ColorPicker },
    setup() {
      return { args, themes: ["neutral", "ocean", "emerald", "amber", "rose"] as const };
    },
    template: `<div class="flex flex-wrap justify-center gap-4">
      <div v-for="t in themes" :key="t" class="space-y-1.5">
        <p class="text-center text-xs font-medium capitalize text-muted-foreground">{{ t }}</p>
        <ColorPicker default-value="#336699" :theme="t" :locale="args.locale" :dir="args.dir" />
      </div>
    </div>`,
  }),
};
export const Disabled: Story = { args: { modelValue: "#336699", enableAlpha: true, disabled: true } };

export const Wheel: Story = {
  render: (args) => ({
    components: { WheelColorPicker },
    setup: () => ({ args, color: ref("#3B82F6") }),
    template: `<WheelColorPicker v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" enable-alpha contrast-against="#FFFFFF" />`,
  }),
};

export const ColorInputField: Story = {
  render: (args) => ({
    components: { ColorInput },
    setup: () => ({ args, color: ref("#10B981") }),
    template: `<div class="space-y-3">
      <ColorInput v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" :disabled="args.disabled" name="accent" clearable copyable contrast-against="#FFFFFF" />
      <p class="font-mono text-xs text-muted-foreground">Form value: {{ color || "(empty)" }}</p>
    </div>`,
  }),
};

export const ContrastChecker: Story = {
  render: (args) => ({
    components: { ColorPicker, ContrastBadge },
    setup: () => ({ args, color: ref("#1D4ED8") }),
    template: `<div class="space-y-2">
      <ColorPicker v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" contrast-against="#FFFFFF" />
      <ContrastBadge :foreground="color" background="#09090B" :locale="args.locale" :dir="args.dir" />
    </div>`,
  }),
};

export const OklchOutput: Story = {
  render: (args) => ({
    components: { ChromeColorPicker },
    setup: () => ({ args, color: ref("oklch(0.623 0.188 259.8)") }),
    template: `<div class="space-y-3">
      <ChromeColorPicker v-model="color" :locale="args.locale" :dir="args.dir" :theme="args.theme" output-format="oklch" default-format="oklch" enable-alpha />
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

export const JapaneseLocale: Story = {
  render: () => ({
    components: { ColorPicker },
    setup: () => ({ color: ref("#E11D48") }),
    template: `<ColorPicker v-model="color" locale="ja" enable-alpha contrast-against="#FFFFFF" />`,
  }),
};

export const ChineseLocale: Story = {
  render: () => ({
    components: { ColorInput },
    setup: () => ({ color: ref("#0EA5E9") }),
    template: `<ColorInput v-model="color" locale="zh" enable-alpha clearable copyable contrast-against="#FFFFFF" />`,
  }),
};

export const ArabicRtlLocale: Story = {
  render: () => ({
    components: { ChromeColorPicker },
    setup: () => ({ color: ref("#10B981CC") }),
    template: `<ChromeColorPicker v-model="color" locale="ar" enable-alpha contrast-against="#FFFFFF" />`,
  }),
};

export const RtlPopoverAndInput: Story = {
  render: () => ({
    components: { ColorInput, ColorPickerPopover },
    setup: () => ({ color: ref("#0F766E") }),
    template: `<div class="flex flex-col items-end gap-4">
      <ColorInput v-model="color" locale="ar" enable-alpha clearable copyable contrast-against="#FFFFFF" />
      <div class="flex flex-wrap gap-3">
        <ColorPickerPopover v-model="color" locale="ar" variant="chrome" enable-alpha />
        <ColorPickerPopover v-model="color" locale="ar" dir="ltr" variant="wheel" enable-alpha />
      </div>
    </div>`,
  }),
};
