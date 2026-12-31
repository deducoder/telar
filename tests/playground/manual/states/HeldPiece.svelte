<script lang="ts">
	import type { Component } from 'svelte';

	/** A piece fixed in one state: it is only looked at, so nothing in it answers. */
	let { component, props = {}, control, held }: { component: Component<any>; props?: Record<string, unknown>; /** What takes the class of the state inside the piece. */ control?: string; /** The class of a state of the pointer or the keyboard (`is-hover`). */ held?: string } = $props();
	const Drawn = $derived(component);
	const hold = (names?: string, where?: string) => (cell: HTMLElement) => {
		if (!names || !where) return;
		const all = names.split(' ');
		const put = () => {
			for (const one of cell.querySelectorAll(where)) if (!all.every((name) => one.classList.contains(name))) one.classList.add(...all);
		};
		put();
		// A piece that changes writes its classes again, and the one held goes with them
		const again = new MutationObserver(put);
		again.observe(cell, { attributes: true, attributeFilter: ['class'], subtree: true, childList: true });
		return () => again.disconnect();
	};
</script>

<div class="held" inert data-held {@attach hold(held, control)}><Drawn {...props} /></div>

<style>
	.held {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		min-width: 0;
	}
	/* What is as wide as its words goes in the middle; a field, a row or a bar takes its whole place */
	.held > :global(:is(.t-btn, .t-iconbtn, .t-chip, .t-link, .t-crumbs, .t-minifoot, .t-pagination-row, .t-swatches, .t-tipwrap, .t-tipped)) {
		justify-self: center;
	}
	/* The rows of a table are what answers, and not what is over them */
	.held :global(.t-table-head) {
		display: none;
	}
	/* What surrounds the piece already names it */
	/* Only as many swatches as there are, with room for the ring of the chosen one */
	.held :global(.t-swatches) {
		grid-template-columns: repeat(2, 44px);
		column-gap: 16px;
	}
	.held :global(.t-label) {
		position: absolute;
		clip-path: inset(50%);
	}
</style>
