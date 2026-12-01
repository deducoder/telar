<script lang="ts">
	import '../shared/hold.js';

	interface Link {
		href: string;
		label: string;
	}

	interface Props {
		links: Link[];
		/** Index of the link of the page that is seen; without it no link is marked and there is no indicator. */
		current?: number;
		label: string;
	}

	let { links, current, label }: Props = $props();

	const marked = $derived(current !== undefined && current >= 0 && current < links.length ? current : undefined);

	// When the labels do not fit and the selector scrolls sideways, the marked link is brought into view, in the middle when it can be.
	// Its width is known once the fonts draw the labels, so it is brought again when the selector changes size.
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

<nav class="t-seg-scroll" aria-label={label} bind:this={scroller}>
	<div class="t-seg" style="--segs:{links.length}{marked !== undefined ? `;--shown:${marked}` : ''}">
		{#if marked !== undefined}<span class="t-seg-ind"></span>{/if}
		{#each links as link, i}
			<a href={link.href} aria-current={i === marked ? 'page' : undefined}>{link.label}</a>
		{/each}
	</div>
</nav>
