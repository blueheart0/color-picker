<script lang="ts">
import {
  type ColorPickerLabels,
  type ColorPickerLocale,
  getContrastReport,
  getLabels,
} from "@blueheart0/color-picker-core";

export let foreground: string;
export let background = "#FFFFFF";
export let locale: ColorPickerLocale = "en";
export let labels: Partial<ColorPickerLabels> | undefined = undefined;
let className = "";

export { className as class };

$: text = getLabels(locale, labels);
$: report = getContrastReport(foreground, background);
</script>

{#if report}
  <div
    data-slot="contrast-badge"
    role="status"
    aria-label="{text.contrastLabel}: {report.ratio}:1 ({report.level})"
    class="cp-contrast-badge {className}"
  >
    <span class="cp-contrast-sample" aria-hidden="true" style:color={foreground} style:background={background}>Aa</span>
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
