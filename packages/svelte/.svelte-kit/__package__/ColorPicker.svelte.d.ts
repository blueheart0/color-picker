import { SvelteComponent } from "svelte";
import { type ColorPickerTheme } from "@blueheart0/color-picker-core";
declare const __propDef: {
    props: {
        value?: string;
        enableAlpha?: boolean;
        disabled?: boolean;
        theme?: ColorPickerTheme;
        recentColors?: string[];
        class?: string;
    };
    events: {
        change: CustomEvent<string>;
    } & {
        [evt: string]: CustomEvent<any>;
    };
    slots: {};
    exports?: {} | undefined;
    bindings?: string | undefined;
};
export type ColorPickerProps = typeof __propDef.props;
export type ColorPickerEvents = typeof __propDef.events;
export type ColorPickerSlots = typeof __propDef.slots;
export default class ColorPicker extends SvelteComponent<ColorPickerProps, ColorPickerEvents, ColorPickerSlots> {
}
export {};
