<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { FOCUSABLE } from '../shared/focusable';
	import { travel } from '../shared/travel.svelte';

	interface Tab {
		label: string;
		/** What is seen under the tabs while this one is the current. */
		content: Snippet;
	}

	interface Props {
		tabs: Tab[];
		/** Index of the tab whose content is seen; the first one when it is none of them. */
		current?: number;
		/** The name of the tabs for a screen reader. */
		label: string;
		/** The person went to another tab. */
		onchange?: (index: number) => void;
	}

	let { tabs, current = $bindable(0), label, onchange }: Props = $props();

	const uid = $props.id();
	const shown = $derived(tabs[current] ? current : 0);
	const way = travel(() => shown);

	function choose(index: number) {
		if (index === shown) return;
		current = index;
		onchange?.(index);
	}

	/** The arrows, Home and End take the focus to another tab, and its content is shown with it. */
	function move(event: KeyboardEvent) {
		if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
		const to = { ArrowRight: (shown + 1) % tabs.length, ArrowLeft: (shown - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
		if (to === undefined) return;
		event.preventDefault();
		document.getElementById(`${uid}-tab-${to}`)?.focus();
		choose(to);
	}

	// A content with nothing to focus inside is a stop of the keyboard itself, so it can be reached and read
	let still = $state<number>();
	$effect(() => {
		const panel = document.getElementById(`${uid}-panel-${shown}`);
		still = panel && !panel.querySelector(FOCUSABLE) ? shown : undefined;
	});
</script>

<div>
	<div class="t-seg" role="tablist" aria-label={label} data-dir={way.dir} style="--segs:{tabs.length};--shown:{shown}">
		<span class="t-seg-ind" aria-hidden="true"></span>
		{#each tabs as tab, i}
			<button type="button" role="tab" id="{uid}-tab-{i}" aria-controls="{uid}-panel-{i}" aria-selected={i === shown} tabindex={i === shown ? 0 : -1} onclick={() => choose(i)} onkeydown={move}>{tab.label}</button>
		{/each}
	</div>
	<!-- Every content stays in the page, so each tab has its own to point to and what was typed in one is kept -->
	{#each tabs as tab, i}
		<div class="t-tabs-panel" role="tabpanel" id="{uid}-panel-{i}" aria-labelledby="{uid}-tab-{i}" hidden={i !== shown} tabindex={i === still ? 0 : undefined}>{@render tab.content()}</div>
	{/each}
</div>
