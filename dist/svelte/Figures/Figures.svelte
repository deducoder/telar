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

	const figures = () => [...dl!.children] as HTMLElement[];
	const px = (one: Element, property: 'width' | 'height' | 'columnGap') => parseFloat(getComputedStyle(one)[property]);

	/** Says the width that four figures or more ask for in one line: with no room, each is as narrow as its longest word or value lets it. The style decides with it, so it does not change with their place. The computed width is the one before any transform, as that of a sheet that comes in. */
	function measureLine() {
		dl!.style.maxWidth = '0';
		const widths = figures().map((one) => px(one, 'width'));
		dl!.style.maxWidth = '';
		dl!.style.setProperty('--t-figs-line', `${Math.ceil(widths.reduce((sum, width) => sum + width, 0) + px(dl!, 'columnGap') * (widths.length - 1))}px`);
	}

	/** Lowers each value by what its name lacks to be as tall as the tallest one of its line, so the values start level, and the changes under them. */
	function levelLines() {
		const names = figures().map((one) => ({ one, top: one.offsetTop, height: px(one.children[0], 'height') }));
		for (const { one, top, height } of names) {
			const tallest = Math.max(...names.filter((other) => other.top === top).map((other) => other.height));
			one.style.setProperty('--t-figs-drop', `${tallest - height}px`);
		}
	}

	$effect(() => {
		// What the figures say, so a change in any of them measures again
		for (const { label, value, change } of items) void [label, value, change];
		const lines = items.length >= 4;
		const levels = items.length > 1 && items.some((one) => one.change);
		if (!dl || !(lines || levels) || typeof ResizeObserver === 'undefined') return;
		const list = dl;
		// A value is as wide as its text, so its size changes when its letters arrive or when a closed layer shows it, never with its place; the size of a name does change with it. Both are heard before the page paints
		const names = levels ? [...dl.querySelectorAll('dt')] : [];
		const values = new Set<Element>(dl.querySelectorAll('dt + dd'));
		let frame = 0;
		const watch = new ResizeObserver((entries) => {
			if (!dl?.getClientRects().length) return;
			if (lines && entries.some((one) => values.has(one.target))) {
				// The new width can change the names in this same frame, which the browser would tell as an error: they are heard again in the next one
				for (const name of names) watch.unobserve(name);
				measureLine();
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(() => names.forEach((name) => watch.observe(name)));
			}
			if (levels) levelLines();
		});
		for (const one of [...values, ...names]) watch.observe(one);
		return () => {
			watch.disconnect();
			cancelAnimationFrame(frame);
			// The same elements draw the next figures, which may have nothing to level
			for (const one of list.children) (one as HTMLElement).style.removeProperty('--t-figs-drop');
		};
	});
</script>

{#snippet list()}
	<dl bind:this={dl} class="t-figs">
		{#each items as figure}<div><dt>{figure.label}</dt><dd>{figure.value}</dd>{#if figure.change}<dd class="t-figs-change">{figure.change}</dd>{/if}</div>{/each}
	</dl>
{/snippet}

{#if label}<div role="group" aria-label={label}>{@render list()}</div>{:else}{@render list()}{/if}
