<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children'> {
		variant?: 'primary' | 'tonal' | 'secondary' | 'destructive' | 'text';
		/** A text button that removes something: in the color of danger. Only with `variant="text"`; the filled one is `destructive`. */
		danger?: boolean;
		block?: boolean;
		small?: boolean;
		/** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
		busy?: boolean;
		/** The verb in gerund ("Guardando") the label becomes while busy; without it the label stays. */
		busyLabel?: string;
		/** It cannot be used: it does not answer, and the keyboard goes past it. A wait is `busy`, which keeps the focus. */
		disabled?: boolean;
		/** Why it cannot be used, under it while it is disabled. Only for a button at full width (`block`). */
		disabledReason?: string;
		children: Snippet;
	}

	let { variant = 'primary', danger = false, block = false, small = false, busy = false, busyLabel, disabled = false, disabledReason, type = 'button', onclick, children, 'aria-describedby': described, ...rest }: Props = $props();

	const uid = $props.id();
	const reason = $derived(disabled && block ? disabledReason : undefined);
	$effect(() => {
		if (!disabledReason || block) return;
		if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV) console.warn('Button: `disabledReason` needs `block`; the reason of a button that is not at full width is not shown.');
	});

	// The wait shows only when it passes 300 ms; a shorter one never flashes the busy state.
	let shown = $state(false);
	$effect(() => {
		if (!busy) {
			shown = false;
			return;
		}
		const timer = setTimeout(() => (shown = true), 300);
		return () => clearTimeout(timer);
	});
</script>

{#snippet button()}
	<button
		{...rest}
		{type}
		{disabled}
		class={['t-btn', `t-btn--${variant}`, variant === 'text' && danger && 't-btn--danger', block && 't-btn--block', small && 't-btn--small', shown && 'is-busy']}
		aria-describedby={reason ? [described, `${uid}-why`].filter(Boolean).join(' ') : described}
		aria-busy={shown ? 'true' : undefined}
		aria-disabled={busy ? 'true' : undefined}
		onclick={(event) => {
			if (busy) return;
			onclick?.(event);
		}}
	>
		{#if shown}<span class="t-spin" aria-hidden="true"></span>{/if}{#if shown && busyLabel}{busyLabel}{:else}{@render children()}{/if}
	</button>
{/snippet}

{#if reason}
	<div class="t-btn-reason">{@render button()}<span class="t-help" id="{uid}-why">{reason}</span></div>
{:else}
	{@render button()}
{/if}
