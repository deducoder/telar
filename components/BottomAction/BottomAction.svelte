<script lang="ts">
	import '../shared/hold.js';
	import { faces } from '../Button/Button.svelte';
	import { createWait } from '../shared/wait.svelte';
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
		/** The verb in gerund («Enviando») the label becomes while busy; without it the label stays. It goes always, not only while busy: the button keeps room for it. */
		busyLabel?: string;
	}

	let { label, href, onclick, icon, quiet = false, disabled = false, busy, busyLabel }: Props = $props();

	// Off wins over waiting: one that is disabled does not show its wait nor say it is busy
	const wait = createWait(() => busy && !disabled);
	const waits = $derived(busy !== undefined || !!busyLabel);

	const look = $derived(['t-btn', 't-btn--primary', 't-btn--block', icon && 't-btn--icon', quiet && 'is-quiet', wait.shown && 'is-busy']);
	const tap = (event: MouseEvent & { currentTarget: EventTarget & HTMLElement }) => {
		if (busy) return event.preventDefault();
		onclick?.(event);
	};
</script>

{#snippet face()}
	{#if icon}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>{/if}{label}
{/snippet}

<div class="t-actionbar">
	{#if href && !disabled}
		<a class={look} {href} aria-busy={wait.shown ? 'true' : undefined} aria-disabled={busy ? 'true' : undefined} onclick={tap}>{@render faces(face, wait, waits, busyLabel)}</a>
	{:else}
		<button {@attach wait.follow} type="button" class={look} {disabled} aria-busy={wait.shown ? 'true' : undefined} aria-disabled={wait.waiting ? 'true' : undefined} onclick={tap}>{@render faces(face, wait, waits, busyLabel)}</button>
	{/if}
</div>
