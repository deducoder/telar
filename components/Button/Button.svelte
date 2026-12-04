<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children'> {
		variant?: 'primary' | 'tonal' | 'secondary' | 'destructive' | 'text';
		block?: boolean;
		small?: boolean;
		/** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
		busy?: boolean;
		/** The verb in gerund ("Guardando") the label becomes while busy; without it the label stays. */
		busyLabel?: string;
		children: Snippet;
	}

	let { variant = 'primary', block = false, small = false, busy = false, busyLabel, type = 'button', onclick, children, ...rest }: Props = $props();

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

<button
	{...rest}
	{type}
	class={['t-btn', `t-btn--${variant}`, block && 't-btn--block', small && 't-btn--small', shown && 'is-busy']}
	aria-busy={shown ? 'true' : undefined}
	aria-disabled={busy ? 'true' : undefined}
	onclick={(event) => {
		if (busy) return;
		onclick?.(event);
	}}
>
	{#if shown}<span class="t-spin" aria-hidden="true"></span>{/if}{#if shown && busyLabel}{busyLabel}{:else}{@render children()}{/if}
</button>
