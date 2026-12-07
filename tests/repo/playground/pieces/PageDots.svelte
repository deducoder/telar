<script lang="ts" module>
	export const piece = {
		title: 'PageDots',
		board: '05d Photo cards',
		states: ['First', 'Last', 'One card'],
		checks: {
			First: '.t-cardrow--full + .t-dots > span[aria-current="true"]:first-child',
			Last: '.t-cardrow--full + .t-dots > span[aria-current="true"]:nth-child(3)',
			'One card': '.t-cardrow--full:not(:has(+ .t-dots))'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CardRow from '../../../../components/CardRow/CardRow.svelte';
	import PageDots from '../../../../components/PageDots/PageDots.svelte';

	const position = (n: number, total: number) => `${n} de ${total}`;
	// The row of «Last» starts on its last card, as if the person had slid it there
	const atEnd = (row: HTMLElement) => {
		requestAnimationFrame(() => row.scrollTo({ left: row.scrollWidth, behavior: 'instant' }));
	};
</script>

{#snippet card(n: number)}<div class="t-card" style="height:152px;display:grid;place-items:center;background:var(--surface-alt)">Elemento destacado {n}</div>{/snippet}

<State name="First">
	<CardRow label="Destacados" full>{#each [1, 2, 3] as n (n)}{@render card(n)}{/each}</CardRow>
	<PageDots count={3} {position} />
</State>
<State name="Last">
	<div {@attach (box: HTMLElement) => atEnd(box.querySelector('.t-cardrow')!)} style="display:contents">
		<CardRow label="Destacados" full>{#each [1, 2, 3] as n (n)}{@render card(n)}{/each}</CardRow>
		<PageDots count={3} {position} />
	</div>
</State>
<State name="One card">
	<CardRow label="Destacados" full>{@render card(1)}</CardRow>
	<PageDots count={1} {position} />
</State>
