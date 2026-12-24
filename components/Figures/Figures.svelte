<script lang="ts">
	import '../shared/hold.js';

	interface Figure {
		/** What the figure counts. */
		label: string;
		/** The figure as it is read, already written by the product: Telar gives it no format. */
		value: string;
		/** How it changed, in words («12 más que ayer»), never only an arrow or a sign. */
		change?: string;
	}

	interface Props {
		/** The figures, up to four: with more, none stands out and a list reads better. They take their place by the width of theirs. */
		items: Figure[];
		/** What the figures are of, for a screen reader, where no title says it. */
		label?: string;
	}

	let { items, label }: Props = $props();

	let dl = $state<HTMLElement>();
	// The width that four figures or more ask for in one line, in px. The style decides with it, so nothing is measured when their place changes its width
	let line = $state<number>();

	/** Reads that width: with no room, each figure is as narrow as its longest word or value lets it. The computed width is the one before any transform, as that of a sheet that comes in. */
	function measure() {
		if (!dl?.getClientRects().length) return;
		dl.style.maxWidth = '0';
		const widths = [...dl.children].map((one) => parseFloat(getComputedStyle(one).width));
		dl.style.maxWidth = '';
		line = Math.ceil(widths.reduce((sum, width) => sum + width, 0) + parseFloat(getComputedStyle(dl).columnGap) * (widths.length - 1));
	}

	$effect(() => {
		// What the figures say, so a change in any of them measures again
		for (const { label, value, change } of items) void [label, value, change];
		if (!dl || items.length < 4 || typeof ResizeObserver === 'undefined') return;
		// A value is as wide as its text, so its size changes when its letters arrive or when a closed layer shows it, never with its place. It is heard before the page paints
		const watch = new ResizeObserver(measure);
		for (const value of dl.querySelectorAll('dt + dd')) watch.observe(value);
		return () => watch.disconnect();
	});
</script>

{#snippet list()}
	<dl bind:this={dl} class="t-figs" style:--t-figs-line={line && `${line}px`}>
		{#each items as figure}<div><dt>{figure.label}</dt><dd>{figure.value}</dd>{#if figure.change}<dd class="t-figs-change">{figure.change}</dd>{/if}</div>{/each}
	</dl>
{/snippet}

{#if label}<div role="group" aria-label={label}>{@render list()}</div>{:else}{@render list()}{/if}
