import { mount } from "@vue/test-utils";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import ColorPicker from "./ColorPicker.vue";

const last = <T>(arr: T[] | undefined): T | undefined => (arr && arr.length > 0 ? arr[arr.length - 1] : undefined);

describe("ColorPicker (Vue)", () => {
  it("renders all controls including alpha channel and passes axe checks", async () => {
    const wrapper = mount(ColorPicker, {
      attachTo: document.body,
      props: { modelValue: "#336699", enableAlpha: true, recentColors: ["#336699", "#FF5733"] },
    });
    expect(wrapper.find('[data-slot="area"]').exists()).toBe(true);
    expect(wrapper.find('[data-slot="hue-slider"]').exists()).toBe(true);
    expect(wrapper.find('[data-slot="alpha-slider"]').exists()).toBe(true);
    expect((wrapper.find('[data-slot="hex-input"]').element as HTMLInputElement).value).toBe("#336699");
    expect((wrapper.find('[data-slot="channel-r"]').element as HTMLInputElement).value).toBe("51");
    expect((wrapper.find('[data-slot="channel-a"]').element as HTMLInputElement).value).toBe("100");

    const results = await axe.run(wrapper.element);
    expect(results.violations).toEqual([]);
    wrapper.unmount();
  });

  it("allows typing a 6-digit hex without clobbering intermediate 3-digit #abc", async () => {
    const wrapper = mount(ColorPicker, { props: { modelValue: "#000000" } });
    const input = wrapper.find('[data-slot="hex-input"]');

    await input.trigger("focus");
    await input.setValue("#abc");
    expect((input.element as HTMLInputElement).value).toBe("#abc");
    expect(last(wrapper.emitted("update:modelValue"))).toEqual(["#AABBCC"]);

    await input.setValue("#abcdef");
    expect((input.element as HTMLInputElement).value).toBe("#abcdef");
    expect(last(wrapper.emitted("update:modelValue"))).toEqual(["#ABCDEF"]);

    await input.trigger("blur");
    expect((input.element as HTMLInputElement).value).toBe("#ABCDEF");
  });

  it("updates recentColors when clicking a swatch and supports theme/disabled", async () => {
    const wrapper = mount(ColorPicker, {
      props: { modelValue: "#336699", theme: "emerald", recentColors: ["#7CC800"] },
    });
    expect(wrapper.attributes("data-theme")).toBe("emerald");

    await wrapper.find('[data-slot="recent-swatch"]').trigger("click");
    expect(last(wrapper.emitted("change"))).toEqual(["#7CC800"]);
    expect(last(wrapper.emitted("update:recentColors"))).toEqual([["#7CC800"]]);
  });
});
