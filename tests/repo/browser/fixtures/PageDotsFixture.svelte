<script lang="ts">
	import CardRow from '../../../../components/CardRow/CardRow.svelte';
	import PageDots from '../../../../components/PageDots/PageDots.svelte';

	let { theme = 'light', count = '3' }: { theme?: string; count?: string } = $props();
	const cards = $derived(Array.from({ length: Number(count) }, (_, i) => i + 1));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<CardRow label="Destacados" full>
		{#each cards as n (n)}<div class="t-card" id={`c${n}`} style="height:152px">Elemento destacado {n}</div>{/each}
	</CardRow>
	<PageDots count={cards.length} position={(n, total) => `${n} de ${total}`} />
</div>
