<script lang="ts">
	import '../shared/hold.js';
	import { untrack } from 'svelte';

	interface Link {
		href: string;
		label: string;
	}

	interface Props {
		links: Link[];
		/** Index of the link of the page that is seen; without it no link is marked and there is no indicator. */
		current?: number;
		label: string;
		/** The container that scrolls the content; the window when it is not given. */
		scroller?: HTMLElement;
	}

	let { links, current, label, scroller: content }: Props = $props();

	const marked = $derived(current !== undefined && current >= 0 && current < links.length ? current : undefined);

	// Each page makes its own selector, so the choice crosses to the next page in the session: the links it was made among, the
	// link it left and when. The next page slides its indicator from that link only when it comes right from it, among the same
	// links; any other arrival (opened directly, from a page with no selector, later) shows it already in its place.
	const KEY = 'telar:link-selector';
	const FRESH = 5000;
	const among = () => links.map((link) => link.href).join('\n');
	// A page the server drew already shows the indicator on the marked link: hydrating it, the indicator stays there and the choice
	// of the page before is used up. The id is the same on the server and when it hydrates, so the markup found is this selector's.
	const uid = $props.id();
	const drawn = typeof document !== 'undefined' && document.querySelector(`[data-link-selector="${uid}"]`) !== null;
	// The link the indicator starts from on arrival, before it slides to the marked one. It is read as the selector is made in the
	// browser, so the first frame already draws the indicator there: read later, the browser could compute its style on the marked
	// link first (anything that measures the page does it) and there would be nothing to slide from.
	let from = $state<number | undefined>(untrack(() => (typeof window === 'undefined' ? undefined : drawn ? void arrival() : arrival())));
	const shown = $derived(from ?? marked);

	// The page the link leads to is the one on screen: the same path and query, whatever its hash says.
	const here = (href: string) => {
		const clean = (path: string) => path.replace(/\/+$/, '') || '/';
		const to = new URL(href, location.href);
		return clean(to.pathname) === clean(location.pathname) && to.search === location.search;
	};

	function tap(event: MouseEvent, index: number) {
		// With a modifier or another button the browser opens the link somewhere else: that is not a tap here.
		if (!plain(event)) return;
		if (index !== marked) {
			leave(event, index);
			return;
		}
		// From a page below the marked link, the link does its job and goes back to the page of the link.
		if (!here(links[index].href)) return;
		event.preventDefault();
		(content ?? window).scrollTo({ top: 0, behavior: 'smooth' });
	}

	// A plain tap or click of the primary button opens the page here; with a modifier the link opens it somewhere else.
	const plain = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

	function leave(event: MouseEvent, index: number) {
		if (marked === undefined || index === marked || !plain(event)) return;
		try {
			sessionStorage.setItem(KEY, JSON.stringify({ links: among(), from: marked, at: Date.now() }));
		} catch {
			// Without storage the next page shows its indicator in its place.
		}
	}

	function arrival(): number | undefined {
		try {
			const saved = sessionStorage.getItem(KEY);
			sessionStorage.removeItem(KEY);
			if (!saved) return;
			const { links: were, from: left, at } = JSON.parse(saved);
			if (were !== among() || Date.now() - at > FRESH || typeof left !== 'number' || left === marked || left >= links.length) return;
			return left;
		} catch {
			return;
		}
	}

	// The style on the link left is fixed first, so it is the one the change starts from even on a page that has not painted yet;
	// two frames later the indicator moves to the marked link, which the transition of telar.css slides with its spring.
	let seg = $state<HTMLElement>();
	$effect(() => {
		if (from === undefined || !seg) return;
		const ind = seg.querySelector('.t-seg-ind');
		if (ind) getComputedStyle(ind).getPropertyValue('--t-l');
		let frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => (from = undefined))));
		return () => cancelAnimationFrame(frame);
	});

	// A selector that stays on screen while the page changes (a layout that keeps it) marks the new page itself and slides there:
	// the choice it remembered is not for a selector of another page.
	let was = untrack(() => marked);
	$effect(() => {
		const now = marked;
		if (now === was) return;
		was = now;
		try {
			sessionStorage.removeItem(KEY);
		} catch {
			// Nothing was remembered.
		}
	});

	// Which way the indicator travels, set before --shown changes so its leading edge is the one that leaves first.
	let last = untrack(() => shown);
	let dir = $state<'r' | 'l'>('r');
	$effect.pre(() => {
		if (shown === undefined || shown === last) return;
		if (last !== undefined) dir = shown > last ? 'r' : 'l';
		last = shown;
	});

	// When the labels do not fit and the selector scrolls sideways, the marked link is brought into view, in the middle when it can be,
	// from the first frame: the indicator slides to it over a selector that does not move. Its width is known once the fonts draw the
	// labels, so it is brought again when the selector changes size.
	let scroller = $state<HTMLElement>();
	$effect(() => {
		const nav = scroller;
		const index = marked;
		if (!nav || index === undefined) return;
		const center = () => {
			if (nav.scrollWidth <= nav.clientWidth) return;
			const link = nav.querySelectorAll<HTMLElement>('.t-seg > a')[index];
			const box = nav.getBoundingClientRect();
			const at = link.getBoundingClientRect();
			nav.scrollLeft += at.left - box.left - (box.width - at.width) / 2;
		};
		center();
		if (typeof ResizeObserver === 'undefined') return;
		const watch = new ResizeObserver(center);
		watch.observe(nav.firstElementChild!);
		return () => watch.disconnect();
	});
</script>

<nav class="t-seg-scroll" aria-label={label} data-link-selector={uid} bind:this={scroller}>
	<div class="t-seg" bind:this={seg} data-dir={dir} style="--segs:{links.length}{shown !== undefined ? `;--shown:${shown}` : ''}">
		{#if shown !== undefined}<span class="t-seg-ind"></span>{/if}
		{#each links as link, i}
			<a href={link.href} aria-current={i === marked ? 'page' : undefined} onclick={(event) => tap(event, i)}>{link.label}</a>
		{/each}
	</div>
</nav>
