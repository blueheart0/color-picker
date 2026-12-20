import { SvelteComponent } from "svelte";
import { type ColorFormat, type ColorPickerLabels, type ColorPickerLocale, type ColorPickerTheme } from "@blueheart0/color-picker-core";
declare const __propDef: {
    props: {
        value?: string;
        enableAlpha?: boolean;
        outputFormat?: ColorFormat;
        disabled?: boolean;
        theme?: ColorPickerTheme;
        recentColors?: string[];
        locale?: ColorPickerLocale;
        labels?: Partial<ColorPickerLabels> | undefined;
        contrastAgainst?: string | undefined;
        name?: string | undefined;
        onChangeEnd?: ((value: string) => void) | undefined;
        class?: string;
    };
    events: {
        change: CustomEvent<string>;
        changeEnd: CustomEvent<string>;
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
