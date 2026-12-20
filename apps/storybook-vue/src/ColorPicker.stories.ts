import { ColorPicker } from "@blueheart0/color-picker-vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import "@blueheart0/color-picker-core/styles.css";
import { ref } from "vue";

const meta = {
  title: "ColorPicker",
  component: ColorPicker,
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
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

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
