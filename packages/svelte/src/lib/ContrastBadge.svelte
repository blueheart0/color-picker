<script lang="ts">
import {
  type ColorPickerDirection,
  type ColorPickerLabels,
  type ColorPickerLocale,
  getContrastReport,
  getLabels,
  getLocaleDirection,
  toSafeCssColor,
} from "@blueheart0/color-picker-core";

export let foreground: string;
export let background = "#FFFFFF";
export let locale: ColorPickerLocale = "en";
export let dir: ColorPickerDirection | undefined = undefined;
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
let className = "";

export { className as class };

$: text = getLabels(locale, labels);
$: resolvedDir = dir ?? (getLocaleDirection(locale) === "rtl" ? "rtl" : undefined);
$: report = getContrastReport(foreground, background);
</script>

{#if report}
  <div
    data-slot="contrast-badge"
    role="group"
    dir={resolvedDir}
    aria-label="{text.contrastLabel}: {report.ratio}:1 ({report.level})"
    class="cp-contrast-badge {className}"
  >
    <span class="cp-contrast-sample" aria-hidden="true" style:color={toSafeCssColor(foreground)} style:background-color={toSafeCssColor(background)}>Aa</span>
    <span class="cp-contrast-ratio">{report.ratio.toFixed(2)}:1</span>
    <span
      data-slot="contrast-level"
      data-pass={report.aa ? "true" : "false"}
      class="cp-contrast-pill"
    >
      {report.level}
    </span>
  </div>
{/if}
