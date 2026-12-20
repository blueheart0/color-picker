<script lang="ts">
  import { onDestroy, createEventDispatcher } from 'svelte';
  import {
    ColorController,
    isEyeDropperSupported,
    pickWithEyeDropper,
    pointToSV,
    pushRecentColor,
    type ColorSnapshot,
  } from '@color-picker/core';

  export let value = '#FF0000';
  export let enableAlpha = false;
  export let recentColors: string[] = [];

  const dispatch = createEventDispatcher<{ change: string }>();
  const CHECKER = 'repeating-conic-gradient(#d4d4d8 0% 25%, transparent 0% 50%) 50% / 10px 10px';

  const controller = new ColorController(value);
  let snap: ColorSnapshot = controller.snapshot;
  let hexInput = '';
  let area: HTMLDivElement;
  let dragging = false;

  const out = (s: ColorSnapshot) => (enableAlpha ? s.hexa : s.hex);
  let emitted = out(snap);
  const off = controller.subscribe((s) => {
    snap = s;
    hexInput = out(s);
  });
  onDestroy(off);

  // controlled value → controller
  $: if (value.toUpperCase() !== emitted.toUpperCase()) controller.setColor(value);

  $: hsva = snap.hsva;
  $: rgba = snap.rgba;
  $: areaBg = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsva.h} 100% 50%))`;
  $: alphaBg = `linear-gradient(to right,transparent,rgb(${rgba.r} ${rgba.g} ${rgba.b}))`;
  const eyeDropper = isEyeDropperSupported();
  const channels = ['r', 'g', 'b'] as const;

  function push() {
    emitted = out(controller.snapshot);
    value = emitted;
    dispatch('change', emitted);
  }
  function commit() {
    push();
    recentColors = pushRecentColor(recentColors, controller.snapshot.hex);
  }
  function moveTo(e: PointerEvent) {
    const { s, v } = pointToSV(e.clientX, e.clientY, area.getBoundingClientRect());
    controller.setSV(s, v);
    push();
  }
  function onDown(e: PointerEvent) {
    dragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    moveTo(e);
  }
  function onMove(e: PointerEvent) {
    if (dragging) moveTo(e);
  }
  function onUp() {
    dragging = false;
    commit();
  }
  function onKey(e: KeyboardEvent) {
    const step = e.shiftKey ? 0.1 : 0.01;
    const d: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    if (!d[e.key]) return;
    e.preventDefault();
    controller.setSV(hsva.s + d[e.key][0], hsva.v + d[e.key][1]);
    commit();
  }
  function onHue(e: Event) {
    controller.setHue(Number((e.target as HTMLInputElement).value));
    push();
  }
  function onAlpha(e: Event) {
    controller.setAlpha(Number((e.target as HTMLInputElement).value) / 100);
    push();
  }
  function onHex(e: Event) {
    const v = (e.target as HTMLInputElement).value;
    hexInput = v;
    if (controller.setColor(v)) push();
  }
  function onRgb(ch: 'r' | 'g' | 'b', e: Event) {
    const n = { r: rgba.r, g: rgba.g, b: rgba.b, [ch]: Number((e.target as HTMLInputElement).value) };
    controller.setRgb(n.r, n.g, n.b);
    push();
  }
  async function pick() {
    const picked = await pickWithEyeDropper();
    if (picked && controller.setColor(picked)) commit();
  }
  function useRecent(c: string) {
    controller.setColor(c);
    commit();
  }
</script>

<div class="w-64 space-y-3 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md">
  <!-- svelte-ignore a11y-no-noninteractive-tabindex -->
  <div
    bind:this={area}
    role="slider"
    aria-label="Saturation and brightness"
    aria-valuenow={Math.round(hsva.v * 100)}
    aria-valuetext={`saturation ${Math.round(hsva.s * 100)}%, brightness ${Math.round(hsva.v * 100)}%`}
    tabindex="0"
    class="relative h-36 w-full cursor-crosshair touch-none rounded-md"
    style:background-image={areaBg}
    on:pointerdown={onDown}
    on:pointermove={onMove}
    on:pointerup={onUp}
    on:keydown={onKey}
  >
    <span
      class="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ring-1 ring-black/30"
      style:left="{hsva.s * 100}%"
      style:top="{(1 - hsva.v) * 100}%"
      style:background={snap.hex}
    />
  </div>

  <input
    type="range"
    aria-label="Hue"
    min="0"
    max="360"
    value={Math.round(hsva.h)}
    class="h-3 w-full cursor-pointer appearance-none rounded-full"
    style="background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
    on:input={onHue}
    on:pointerup={commit}
  />

  {#if enableAlpha}
    <div class="rounded-full" style:background={CHECKER}>
      <input
        type="range"
        aria-label="Alpha"
        min="0"
        max="100"
        value={Math.round(hsva.a * 100)}
        class="h-3 w-full cursor-pointer appearance-none rounded-full"
        style:background={alphaBg}
        on:input={onAlpha}
        on:pointerup={commit}
      />
    </div>
  {/if}

  <div class="flex items-center gap-2">
    {#if eyeDropper}
      <button
        type="button"
        aria-label="Pick color from screen"
        class="inline-flex size-8 shrink-0 items-center justify-center rounded-md border bg-background text-sm hover:bg-accent"
        on:click={pick}
      >
        ⌖
      </button>
    {/if}
    <span class="size-8 shrink-0 rounded-md border" style:background={CHECKER}>
      <span class="block size-full rounded-md" style:background={snap.rgbString} />
    </span>
    <input
      aria-label="Hex"
      value={hexInput}
      spellcheck="false"
      class="h-8 w-full min-w-0 rounded-md border border-input bg-background px-2 font-mono text-sm uppercase"
      on:input={onHex}
      on:blur={() => (hexInput = out(controller.snapshot))}
      on:keydown={(e) => e.key === 'Enter' && commit()}
    />
  </div>

  <div class="grid grid-cols-3 gap-2">
    {#each channels as ch (ch)}
      <label class="text-center text-xs uppercase text-muted-foreground">
        <input
          type="number"
          min="0"
          max="255"
          value={rgba[ch]}
          class="mb-0.5 h-8 w-full rounded-md border border-input bg-background px-1 text-center text-sm text-foreground"
          on:input={(e) => onRgb(ch, e)}
          on:blur={commit}
        />
        {ch}
      </label>
    {/each}
  </div>

  {#if recentColors.length}
    <div class="flex flex-wrap gap-1.5" aria-label="Recent colors">
      {#each recentColors as c (c)}
        <button type="button" title={c} class="size-5 rounded border" style:background={c} on:click={() => useRecent(c)} />
      {/each}
    </div>
  {/if}
</div>
