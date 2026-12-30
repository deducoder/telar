<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import PageDots from '../../../../../components/PageDots/PageDots.svelte';

	// The row starts on its last card, as if the person had slid it there
	const atEnd = (box: HTMLElement) => {
		const row = box.querySelector<HTMLElement>('.slides')!;
		requestAnimationFrame(() => row.scrollTo({ left: row.scrollWidth, behavior: 'instant' }));
	};
</script>

<div class="rowbox" {@attach atEnd}>
	<div class="slides">
		<Card title="Taller de dibujo" detail="Sábados, 10:00">
			<p>Quedan 4 lugares.</p>
			{#snippet actions()}<Button>Apartar lugar</Button>{/snippet}
		</Card>
		<Card title="Mural del centro" detail="Empieza el 8 de enero">
			<p>Quedan 9 lugares.</p>
			{#snippet actions()}<Button>Apartar lugar</Button>{/snippet}
		</Card>
		<Card title="Taller de grabado" detail="Jueves, 18:00">
			<p>Quedan 2 lugares.</p>
			{#snippet actions()}<Button>Apartar lugar</Button>{/snippet}
		</Card>
	</div>
	<PageDots count={3} position={(n, total) => `${n} de ${total}`} />
</div>

<style>
	.rowbox { width: 100%; max-width: 328px; margin-inline: auto; }
	.slides { display: flex; align-items: flex-start; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
	.slides > :global(*) { flex: 0 0 100%; scroll-snap-align: start; scroll-snap-stop: always; }
</style>
