<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:12px">
	<Card title="Mural del centro" detail="Empieza el 8 de enero" href="#mural">
		{#snippet status()}<Badge status="running" label="En curso" plain />{/snippet}
		<p>Falta elegir los colores del muro norte y confirmar con el barrio la fecha para pintar.</p>
	</Card>
	<Card title="Taller de dibujo" detail="Sábados, 10:00" href="#taller">
		<p>Quedan 4 lugares.</p>
	</Card>
</div>
