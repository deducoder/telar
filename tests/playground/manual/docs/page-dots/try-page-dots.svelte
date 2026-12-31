<script lang="ts">
	import Card from '../../../../../components/Card/Card.svelte';
	import PageDots from '../../../../../components/PageDots/PageDots.svelte';

	let { count = 3, ...props }: { count?: number; [prop: string]: any } = $props();
	const cards = ['Taller de dibujo', 'Mural del centro', 'Taller de grabado', 'Taller de telar', 'Taller de barro'];
	const position = (n: number, total: number) => `${n} de ${total}`;
</script>

<div style="width:100%;max-width:328px;margin:0 auto">
	<!-- The row is the product's: one card at a time, across its whole width -->
	<div class="slides" style="display:flex;align-items:flex-start;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none">
		{#each cards.slice(0, count) as title (title)}
			<div style="flex:0 0 100%;scroll-snap-align:start;scroll-snap-stop:always"><Card {title} detail="Sábados, 10:00" /></div>
		{/each}
	</div>
	<PageDots {...props} {count} {position} />
</div>
