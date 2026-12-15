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
		/** Choosing a page replaces the step of the history instead of adding one, for the views of one same page. */
		replace?: boolean;
	}

	let { links, current, label, scroller: content, replace = false }: Props = $props();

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
	// The choice is read even on markup the server drew, so it is used up there too and no later selector slides from it.
	const left = typeof window === 'undefined' ? undefined : untrack(arrival);
	let from = $state<number | undefined>(drawn ? undefined : left);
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
			if (replace) swap(event);
			if (marked === undefined) return;
			try {
				sessionStorage.setItem(KEY, JSON.stringify({ links: among(), from: marked, at: Date.now() }));
			} catch {
				// Without storage the next page shows its indicator in its place.
			}
			return;
		}
		// From a page below the marked link, the link does its job and goes back to the page of the link.
		if (!here(links[index].href)) return;
		event.preventDefault();
		(content ?? window).scrollTo({ top: 0, behavior: 'smooth' });
	}

	// A router of the product that takes the click reads `data-sveltekit-replacestate` and replaces the step by itself. It listens
	// above the link, so the selector waits for the click to reach the window: only a click nobody took is opened here, over the
	// step of the page that is seen.
	function swap(event: MouseEvent) {
		const href = (event.currentTarget as HTMLAnchorElement).href;
		const last = (reached: MouseEvent) => {
			if (reached !== event || reached.defaultPrevented) return;
			reached.preventDefault();
			location.replace(href);
		};
		addEventListener('click', last, { once: true });
		// A click that something stopped on its way never reaches the window
		setTimeout(() => removeEventListener('click', last));
	}

	// A plain tap or click of the primary button opens the page here; with a modifier the link opens it somewhere else.
	const plain = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

	function arrival(): number | undefined {
		try {
			const saved = sessionStorage.getItem(KEY);
			sessionStorage.removeItem(KEY);
			if (!saved) return;
			const { links: were, from: left, at } = JSON.parse(saved);
			if (were !== among() || Date.now() - at > FRESH || typeof left !== 'number' || left === marked) return;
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
		getComputedStyle(seg.querySelector('.t-seg-ind')!).getPropertyValue('--t-l');
		let frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => (from = undefined))));
		return () => cancelAnimationFrame(frame);
	});

	// A selector that stays on screen while the page changes (a layout that keeps it) marks the new page itself and slides there:
	// the choice it remembered is not for a selector of another page.
	// When it is made, arrival has already used the choice up, so there is nothing left to forget.
	$effect(() => {
		void marked;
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
	let nav = $state<HTMLElement>();
	$effect(() => {
		const strip = nav;
		const index = marked;
		if (!strip || index === undefined) return;
		const center = () => {
			if (strip.scrollWidth <= strip.clientWidth) return;
			const link = strip.querySelectorAll<HTMLElement>('.t-seg > a')[index];
			const box = strip.getBoundingClientRect();
			const at = link.getBoundingClientRect();
			strip.scrollLeft += at.left - box.left - (box.width - at.width) / 2;
		};
		center();
		if (typeof ResizeObserver === 'undefined') return;
		const watch = new ResizeObserver(center);
		watch.observe(strip.firstElementChild!);
		return () => watch.disconnect();
	});
</script>

<nav class="t-seg-scroll" aria-label={label} data-link-selector={uid} bind:this={nav}>
	<div class="t-seg" bind:this={seg} data-dir={dir} style="--segs:{links.length}{shown !== undefined ? `;--shown:${shown}` : ''}">
		{#if shown !== undefined}<span class="t-seg-ind"></span>{/if}
		{#each links as link, i}
			<a href={link.href} data-label={link.label} data-sveltekit-replacestate={replace ? '' : undefined} aria-current={i === marked ? 'page' : undefined} onclick={(event) => tap(event, i)}>{link.label}</a>
		{/each}
	</div>
</nav>
