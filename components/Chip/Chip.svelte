<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { inChips } from '../shared/chips';

	interface Props {
		/** What it says: one or two words. One that does not fit is cut. */
		label: string;
		/** Whether the filter is on. Bindable. */
		pressed?: boolean;
		/** How many there are of what it filters, after the text. */
		count?: number;
		/** Its X was touched: the product takes it out of its list, or asks first. With it the chip is one that is removed, not a filter. */
		onremove?: () => void;
		/** What a screen reader hears of its X, with what it removes: «Quitar Diseño». */
		removeLabel?: string;
		/** 32 instead of 40, for a bar or a card. */
		size?: 'small' | 'default';
		/** It is seen but not touched. */
		disabled?: boolean;
		/** A symbol or an `Avatar` before the text. In a filter that is on, the check takes its place. */
		start?: Snippet;
	}
	/** It filters or it is removed, never the two. */
	type Filter = Omit<Props, 'onremove' | 'removeLabel'> & { onremove?: undefined; removeLabel?: undefined };
	type Removable = Omit<Props, 'pressed' | 'count' | 'onremove' | 'removeLabel'> & { onremove: () => void; removeLabel: string; pressed?: undefined; count?: undefined };

	let { label, pressed = $bindable(), count, onremove, removeLabel, size = 'default', disabled = false, start }: Filter | Removable = $props();

	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	// Alone it comes and goes at once; in a group it fades in its place, and the rest close the gap
	const group = inChips();
	const come = () => group?.came();
	const back = (x: HTMLElement) => {
		if (!disabled) group?.back(x);
	};
	// Decided once the whole update is in the page
	const leave = (chip: HTMLElement) => () => group?.leave(chip) ?? { duration: 0 };

	const small = $derived(size === 'small' && 't-chip--small');
</script>

{#snippet mark(stroke: string)}<span class="t-chip-mark"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={stroke} /></svg></span>{/snippet}

{#if onremove}
	<bdi class={['t-chip t-chip--removable', small, disabled && 'is-off']} {@attach come} out:leave|global onoutroend={() => group?.left()}>
		{#if start}<span class="t-chip-start">{@render start()}</span>{/if}
		<span class="t-chip-label">{label}</span>
		<button type="button" class="t-chip-x" aria-label={removeLabel} {disabled} {@attach back} onclick={() => onremove()}>{@render mark(CLOSE)}</button>
	</bdi>
{:else}
	<button type="button" class={['t-pill t-chip', small]} aria-pressed={!!pressed} {disabled} {@attach come} onclick={() => (pressed = !pressed)}>
		{#if start}<span class="t-chip-start">{@render start()}{@render mark(CHECK)}</span>{:else}{@render mark(CHECK)}{/if}
		<span class="t-chip-label">{label}</span>
		{#if count !== undefined}<span class="t-chip-count">{count}</span>{/if}
	</button>
{/if}
