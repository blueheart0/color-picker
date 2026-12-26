<script lang="ts">
import { toSafeCssColor } from "@blueheart0/color-picker-core";

export let color: string;
export let circle = false;
let className = "";

export { className as class };
</script>

<span data-slot="swatch" class="cp-swatch {circle ? 'cp-swatch-circle' : ''} {className}">
  <span class="cp-swatch-fill" style:background-color={toSafeCssColor(color)} />
</span>
