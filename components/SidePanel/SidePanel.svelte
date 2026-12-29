<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { holdNoRows } from '../shared/in-list';
	import { reach } from '../shared/reach.svelte';
	import { keepPlace } from '../shared/keep-place';
	import { count } from '../shared/desktop-state.svelte';

	interface Props {
		/** Whether the panel is open. */
		open?: boolean;
		/** What the panel is for a screen reader. It is not drawn: the title a person sees goes in `header`. */
		label: string;
		/** How wide it is, in px, while it fits beside the page. */
		width?: number;
		/** Over the content, always in sight. */
		header?: Snippet;
		/** What scrolls when it does not fit in the panel. */
		children: Snippet;
		/** Under the content, always in sight. */
		footer?: Snippet;
	}

	let { open = $bindable(true), label, width, header, children, footer }: Props = $props();
	holdNoRows();

	const content = reach();
	// In a low window what scrolls is the whole panel
	const whole = reach();

	// An open panel collapses the navigation; the navigation comes back when the panel goes.
	$effect(() => {
		if (!open) return;
		count(1);
		return () => count(-1);
	});
</script>

{#if open}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<aside
		class="t-sidepanel t-sidepanel--zones"
		style:width={width === undefined ? undefined : `${width}px`}
		aria-label={label}
		tabindex={whole.scrolls ? 0 : undefined}
		{@attach whole.attach}
	>
		{#if header}<div class="t-sidepanel-head">{@render header()}</div>{/if}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			class="t-sidepanel-body"
			role={content.scrolls ? 'group' : undefined}
			aria-label={content.scrolls ? label : undefined}
			tabindex={content.scrolls ? 0 : undefined}
			{@attach content.attach}
			{@attach keepPlace}
		>
			{@render children()}
		</div>
		{#if footer}<div class="t-sidepanel-foot">{@render footer()}</div>{/if}
	</aside>
{/if}
