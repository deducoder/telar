<script lang="ts">
	import '../shared/hold.js';
	import { flushSync, tick, untrack, type Snippet } from 'svelte';
	import { contentArrives, contentLeaves, type Side } from '../shared/content-change';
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
	// The content that is leaving: the keyboard cannot go into it, since it is about to be hidden
	let out = $state<number>();
	$effect(() => {
		const next = shown;
		untrack(() => change(next));
	});
	$effect(() => () => moving?.cancel());

	function cut(next: number) {
		moving?.cancel();
		moving = undefined;
		out = undefined;
		seen = next;
	}

	function change(next: number) {
		const side: Side | undefined = next !== asked ? undefined : next > seen ? 1 : -1;
		asked = undefined;
		const was = panel(seen);
		// In the middle of a change there is no wait for it to end: the last tab asked is seen at once
		if (moving || next === seen || !was?.animate) return cut(next);
		// The focus that is already inside stays where it is
		if (!was.contains(document.activeElement)) out = seen;
		const leaving = (moving = contentLeaves(was, side));
		leaving.onfinish = () => {
			flushSync(() => {
				out = undefined;
				seen = next;
			});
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
		// Tab goes into the content: in the middle of a change it ends there, so the focus never lands on the one that is leaving
		if (event.key === 'Tab' && moving) flushSync(() => cut(shown));
		const to = { ArrowRight: (shown + 1) % tabs.length, ArrowLeft: (shown - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
		if (to === undefined) return;
		event.preventDefault();
		document.getElementById(`${uid}-tab-${to}`)?.focus();
		choose(to);
	}

	// When the names do not fit and the tabs scroll sideways, the current one is brought into view, in the middle when it can be. Its
	// width is known once the fonts draw the names, so it is brought again when the tabs change size.
	let strip = $state<HTMLElement>();
	$effect(() => {
		const box = strip;
		const index = shown;
		if (!box) return;
		const center = () => {
			const tab = document.getElementById(`${uid}-tab-${index}`);
			if (!tab || box.scrollWidth <= box.clientWidth) return;
			const [around, at] = [box.getBoundingClientRect(), tab.getBoundingClientRect()];
			box.scrollLeft += at.left - around.left - (around.width - at.width) / 2;
		};
		center();
		if (typeof ResizeObserver === 'undefined') return;
		const watch = new ResizeObserver(center);
		watch.observe(box.firstElementChild!);
		return () => watch.disconnect();
	});
</script>

<div>
	<div class="t-seg-scroll" bind:this={strip}>
		<div class="t-seg" role="tablist" aria-label={label} data-dir={way.dir} style="--segs:{tabs.length};--shown:{shown}">
			<span class="t-seg-ind" aria-hidden="true"></span>
			{#each tabs as tab, i}
				<button type="button" role="tab" id="{uid}-tab-{i}" aria-controls="{uid}-panel-{i}" data-label={tab.label} aria-selected={i === shown} tabindex={i === shown ? 0 : -1} onclick={() => choose(i)} onkeydown={move}>{tab.label}</button>
			{/each}
		</div>
	</div>
	<!-- Every content stays in the page, so each tab has its own to point to and what was typed in one is kept. The one seen is always a
	     stop of the keyboard, whatever it holds, so it can be reached and read even when that changes -->
	{#each tabs as tab, i}
		<div class="t-tabs-panel" role="tabpanel" id="{uid}-panel-{i}" aria-labelledby="{uid}-tab-{i}" hidden={i !== seen} inert={i === out} tabindex="0">{@render tab.content()}</div>
	{/each}
</div>
