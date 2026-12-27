<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { fly } from 'svelte/transition';
	import { MediaQuery } from 'svelte/reactivity';

	interface Props {
		/** Goes inside the zone of the bar, 8 above it, like the state of a process in progress. */
		above?: Snippet;
		/** There is a selection to summarize. The bar is not there without one. */
		visible: boolean;
		/** The count, e.g. "2 items". */
		title: string;
		/** The total, e.g. "$145.00". */
		detail?: string;
		actionLabel: string;
		disabled?: boolean;
		/** Why the action is not available. The summary stays. */
		disabledReason?: string;
		/** Lift the bar 16 above the tab bar. */
		withTabBar?: boolean;
		onaction?: () => void;
	}

	let {
		above,
		visible,
		title,
		detail = '',
		actionLabel,
		disabled = false,
		disabledReason = '',
		withTabBar = false,
		onaction
	}: Props = $props();

	const uid = $props.id();
	const tablet = new MediaQuery('min-width: 600px');
	const calm = new MediaQuery('prefers-reduced-motion: reduce');
	const SETTLE = 500;

	const summary = $derived([title, detail].filter(Boolean).join(', '));
	const small = $derived([detail, disabled ? disabledReason : ''].filter(Boolean).join(' · '));

	/** The announcement waits for the last change to settle, so a person who keeps adding hears the final count once. */
	let spoken = $state('');
	$effect(() => {
		const next = visible ? summary : '';
		const timer = setTimeout(() => (spoken = next), next ? SETTLE : 0);
		return () => clearTimeout(timer);
	});
</script>

<span class="t-vh" aria-live="polite">{spoken}</span>
{#if visible}
	<div
		class="t-sumbar-wrap"
		class:t-sumbar-wrap--tabs={withTabBar}
		in:fly={{ y: 8, duration: calm.current ? 0 : 200 }}
		out:fly={{ y: 8, duration: calm.current ? 0 : 200 }}
	>
		{#if above}{@render above()}{/if}
		<div class="t-sumbar" class:t-sumbar--wide={tablet.current}>
			<span class="t-sumbar-t">
				<b>{title}</b>
				{#if small}<small id="{uid}-why">{small}</small>{/if}
			</span>
			<button
				type="button"
				class="t-btn t-btn--primary"
				{disabled}
				aria-describedby={disabled && small ? `${uid}-why` : undefined}
				onclick={() => onaction?.()}>{actionLabel}</button
			>
		</div>
	</div>
{/if}
