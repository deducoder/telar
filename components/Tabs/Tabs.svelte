<script lang="ts">
	import '../shared/hold.js';
	import { flushSync, tick, untrack, type Snippet } from 'svelte';
	import { contentArrives, contentLeaves, type Side } from '../shared/content-change';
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

	const panel = (index: number) => document.getElementById(`${uid}-panel-${index}`);

	// The tab is marked at the touch; its content is seen once the one before has left
	let seen = $state(untrack(() => shown));
	// The tab the person asked for: the change goes toward its side. One of the product has no side and only fades
	let asked: number | undefined;
	let moving: Animation | undefined;
	$effect(() => {
		const next = shown;
		untrack(() => change(next));
	});
	$effect(() => () => moving?.cancel());

	function change(next: number) {
		const side: Side | undefined = next !== asked ? undefined : next > seen ? 1 : -1;
		asked = undefined;
		const was = panel(seen);
		// In the middle of a change there is no wait for it to end: the last tab asked is seen at once
		if (moving || next === seen || !was?.animate) {
			moving?.cancel();
			moving = undefined;
			seen = next;
			return;
		}
		const leaving = (moving = contentLeaves(was, side));
		leaving.onfinish = () => {
			flushSync(() => (seen = next));
			leaving.cancel();
			moving = undefined;
			const now = panel(next);
			if (!now) return;
			const arriving = (moving = contentArrives(now, side));
			arriving.onfinish = () => (moving = undefined);
		};
	}

	function choose(index: number) {
		if (index === shown) return;
		asked = index;
		current = index;
		onchange?.(index);
		// A product that refuses the tab leaves nothing asked: what it does later is its own change
		tick().then(() => (asked = undefined));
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
		const now = panel(seen);
		still = now && !now.querySelector(FOCUSABLE) ? seen : undefined;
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
		<div class="t-tabs-panel" role="tabpanel" id="{uid}-panel-{i}" aria-labelledby="{uid}-tab-{i}" hidden={i !== seen} tabindex={i === still ? 0 : undefined}>{@render tab.content()}</div>
	{/each}
</div>
