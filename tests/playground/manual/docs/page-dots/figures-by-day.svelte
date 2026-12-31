<script lang="ts">
	import Card from '../../../../../components/Card/Card.svelte';
	import Figures from '../../../../../components/Figures/Figures.svelte';
	import PageDots from '../../../../../components/PageDots/PageDots.svelte';
</script>

<div class="rowbox">
	<div class="slides">
		<Card title="Hoy" detail="Sábado">
			<Figures items={[{ label: 'Registros', value: '86' }, { label: 'Bajas', value: '3' }]} />
		</Card>
		<Card title="Ayer" detail="Viernes">
			<Figures items={[{ label: 'Registros', value: '74' }, { label: 'Bajas', value: '5' }]} />
		</Card>
	</div>
	<PageDots count={2} position={(n, total) => `${n} de ${total}`} />
</div>

<style>
	.rowbox { width: 100%; max-width: 328px; margin-inline: auto; }
	.slides { display: flex; align-items: flex-start; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
	.slides > :global(*) { flex: 0 0 100%; scroll-snap-align: start; scroll-snap-stop: always; }
</style>
