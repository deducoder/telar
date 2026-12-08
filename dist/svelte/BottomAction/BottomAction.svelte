<script lang="ts">
	import '../shared/hold.js';
	import type { MouseEventHandler } from 'svelte/elements';

	interface Props {
		/** What the one primary of the screen does, as the product says it: «Ver selección». */
		label: string;
		/** Leads to its destination: a link (`<a>`), which works without JavaScript. */
		href?: string;
		/** The action of the screen, here. */
		onclick?: MouseEventHandler<HTMLElement>;
		/** The path of an icon before the label, from the iconography of the tokens. */
		icon?: string;
		/** Looks disabled, half and without shadow, and still responds: a closed place that still lets see what was chosen. */
		quiet?: boolean;
		/** It cannot be done: half, without shadow, and it does not respond, also when it has `href`. */
		disabled?: boolean;
		/** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
		busy?: boolean;
		/** The verb in gerund («Enviando») the label becomes while busy; without it the label stays. */
		busyLabel?: string;
	}

	let { label, href, onclick, icon, quiet = false, disabled = false, busy = false, busyLabel }: Props = $props();

	// The wait shows only when it passes 300 ms; a shorter one never flashes the busy state, as in Button.
	let shown = $state(false);
	$effect(() => {
		if (!busy) {
			shown = false;
			return;
		}
		const timer = setTimeout(() => (shown = true), 300);
		return () => clearTimeout(timer);
	});

	const look = $derived(['t-btn', 't-btn--primary', 't-btn--block', icon && 't-btn--icon', quiet && 'is-quiet', shown && 'is-busy']);
	const tap = (event: MouseEvent & { currentTarget: EventTarget & HTMLElement }) => {
		if (busy) return event.preventDefault();
		onclick?.(event);
	};
</script>

{#snippet face()}
	{#if shown}<span class="t-spin" aria-hidden="true"></span>{:else if icon}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>{/if}{shown && busyLabel ? busyLabel : label}
{/snippet}

<div class="t-actionbar">
	{#if href && !disabled}
		<a class={look} {href} aria-busy={shown ? 'true' : undefined} aria-disabled={busy ? 'true' : undefined} onclick={tap}>{@render face()}</a>
	{:else}
		<button type="button" class={look} {disabled} aria-busy={shown ? 'true' : undefined} aria-disabled={busy ? 'true' : undefined} onclick={tap}>{@render face()}</button>
	{/if}
</div>
