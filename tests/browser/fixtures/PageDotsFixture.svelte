<script lang="ts">
	import PageDots from '../../../components/PageDots/PageDots.svelte';

	let { theme = 'light', count = '3' }: { theme?: string; count?: string } = $props();
	const cards = $derived(Array.from({ length: Number(count) }, (_, i) => i + 1));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="slides">
		{#each cards as n (n)}<div class="t-card" id={`c${n}`} style="height:152px">Elemento {n}</div>{/each}
	</div>
	<PageDots count={cards.length} position={(n, total) => `${n} de ${total}`} />
</div>

<style>
	/* A row of the product: it slides sideways one item at a time, with nothing of Telar that leaves */
	.slides { display: flex; gap: 32px; overflow-x: auto; scroll-snap-type: x mandatory; }
	.slides > :global(*) { flex: none; width: 100%; scroll-snap-align: start; scroll-snap-stop: always; }
</style>
