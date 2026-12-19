<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import Layer from '../Layer/Layer.svelte';

	interface Props {
		open?: boolean;
		/** The name of what is behind the page, for a screen reader. */
		label: string;
		/** The name of the edge of the page that closes it. */
		closeLabel: string;
		/** What the page moves aside to show: the contents of the site. */
		behind: Snippet;
		/** The page, with its top bar. */
		children: Snippet;
	}

	let { open = $bindable(false), label, closeLabel, behind, children }: Props = $props();

	let page = $state<HTMLElement>();
	/** The page has left the flow of the document and is a still screen, from the moment it opens until it is back in place. */
	let held = $state(false);
	/** The page is aside, or on its way there. */
	let aside = $state(false);
	/** The height the page leaves in the document while it is held, so the document keeps where it was read and goes back to it. */
	let room = $state<number>();

	// Opening: the page becomes a screen that shows where it was, and then moves aside. Closing: it comes back and then returns
	// to the flow of the document, where the page was left. Closed it is the page as it would be with no drawer: no position, no
	// transform and no layer of its own, so Safari of an iPhone paints its bars as it would.
	$effect(() => {
		if (!page) return;
		const node = page;
		if (open) {
			if (untrack(() => aside)) return;
			// The open layer fixes the body where the page was, and then the page is read from the body
			const at = window.scrollY || -parseFloat(document.body.style.top || '0') || 0;
			// A page still held, opened again on its way back, is the height of the screen: the room it left is kept
			if (!untrack(() => held)) room = node.offsetHeight;
			held = true;
			let frame = requestAnimationFrame(() => {
				node.scrollTop = at;
				frame = requestAnimationFrame(() => (aside = true));
			});
			return () => cancelAnimationFrame(frame);
		}
		if (!untrack(() => held)) return;
		// Closed before it moved aside, the page has nowhere to come back from: nothing slides and nothing ends
		const moved = untrack(() => aside);
		aside = false;
		const done = () => {
			held = false;
			room = undefined;
			// A place of this same page that a link chose is reached once the page is back in the document
			const place = anchor;
			anchor = undefined;
			if (place) requestAnimationFrame(() => document.getElementById(place)?.scrollIntoView());
		};
		if (!moved || parseFloat(getComputedStyle(node).transitionDuration) === 0) {
			const frame = requestAnimationFrame(done);
			return () => cancelAnimationFrame(frame);
		}
		const end = (event: TransitionEvent) => {
			if (event.target === node && event.propertyName === 'translate') done();
		};
		node.addEventListener('transitionend', end);
		return () => node.removeEventListener('transitionend', end);
	});

	/** The `id` of a place of this same page that a link of the drawer chose. */
	let anchor: string | undefined;

	// A page chosen in the list is where the person goes: the focus does not go back to the button that opened the drawer
	function choose(event: MouseEvent) {
		const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
		if (!link) return;
		if (link.hash && link.origin + link.pathname + link.search === location.origin + location.pathname + location.search) anchor = decodeURIComponent(link.hash.slice(1));
		if (page) {
			page.inert = false;
			page.focus({ preventScroll: true });
		}
		open = false;
	}
</script>

<div style:height={room === undefined ? undefined : `${room}px`}>
	<!-- Out of reach only while it is open: as it comes back the focus goes back to the button that opened it -->
	<div class="t-drawer-page" class:is-held={held} class:is-aside={aside} inert={open} tabindex="-1" bind:this={page}>
		{@render children()}
	</div>
</div>
<Layer bind:open {label} class="t-drawer" veilStyle="background:var(--surface-alt)">
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="t-drawer-list" onclick={choose}>{@render behind()}</div>
	<!-- The edge of the page is what is left of it in view: the page does not take a touch while it is aside, this does -->
	<button type="button" class="t-drawer-edge" aria-label={closeLabel} onclick={() => (open = false)}></button>
</Layer>
