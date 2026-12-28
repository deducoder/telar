<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/** What it says: one or two words. One that does not fit is cut. */
		label: string;
		/** Whether the filter is on. Bindable. */
		pressed?: boolean;
		/** How many there are of what it filters, after the text. */
		count?: number;
		/** 32 instead of 40, for a bar or a card. */
		size?: 'small' | 'default';
		/** It is seen but not touched. */
		disabled?: boolean;
		/** A symbol or an `Avatar` before the text. In a filter that is on, the check takes its place. */
		start?: Snippet;
	}

	let { label, pressed = $bindable(), count, size = 'default', disabled = false, start }: Props = $props();

	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
</script>

{#snippet mark(stroke: string)}<span class="t-chip-mark"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={stroke} /></svg></span>{/snippet}

<button type="button" class={['t-pill t-chip', size === 'small' && 't-chip--small']} aria-pressed={!!pressed} {disabled} onclick={() => (pressed = !pressed)}>
	{#if start}<span class="t-chip-start">{@render start()}{@render mark(CHECK)}</span>{:else}{@render mark(CHECK)}{/if}
	<span class="t-chip-label">{label}</span>
	{#if count !== undefined}<span class="t-chip-count">{count}</span>{/if}
</button>
