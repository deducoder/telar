<script lang="ts" module>
	export const piece = {
		title: 'PageDots',
		board: 'Page dots',
		states: ['First', 'Last', 'One card'],
		checks: {
			First: '.slides + .t-dots > span[aria-current="true"]:first-child',
			Last: '.slides + .t-dots > span[aria-current="true"]:nth-child(3)',
			'One card': '.slides:not(:has(+ .t-dots))'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import PageDots from '../../../components/PageDots/PageDots.svelte';

	const position = (n: number, total: number) => `${n} de ${total}`;
	// The row of «Last» starts on its last card, as if the person had slid it there
	const atEnd = (row: HTMLElement) => {
		requestAnimationFrame(() => row.scrollTo({ left: row.scrollWidth, behavior: 'instant' }));
	};
</script>

{#snippet card(n: number)}<div class="t-card" style="height:152px;display:grid;place-items:center;background:var(--surface-alt)">Elemento destacado {n}</div>{/snippet}

<State name="First">
	<div class="slides">{#each [1, 2, 3] as n (n)}{@render card(n)}{/each}</div>
	<PageDots count={3} {position} />
</State>
<State name="Last">
	<div {@attach (box: HTMLElement) => atEnd(box.querySelector('.slides')!)} style="display:contents">
		<div class="slides">{#each [1, 2, 3] as n (n)}{@render card(n)}{/each}</div>
		<PageDots count={3} {position} />
	</div>
</State>
<State name="One card">
	<div class="slides">{@render card(1)}</div>
	<PageDots count={1} {position} />
</State>

<style>
	/* The row is of the product: Telar draws only its dots */
	.slides { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
	.slides > * { flex: 0 0 100%; scroll-snap-align: start; scroll-snap-stop: always; }
</style>
