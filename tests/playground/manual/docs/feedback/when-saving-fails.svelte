<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import Notice from '../../../../../components/Notice/Notice.svelte';

	let saved = $state(false);
</script>

<div style="display:flex;flex-direction:column;gap:8px;width:100%">
	{#if saved}
		<Notice tone="success" title="Listo" text="El cambio quedó guardado." />
	{:else}
		<Notice tone="danger" title="No se pudo guardar" text="Revisa tu conexión e intenta de nuevo." />
	{/if}
	<Card title="Elemento uno" detail="Sábados, 10:00">
		{#snippet actions()}<Button onclick={() => (saved = !saved)}>{saved ? 'Deshacer' : 'Reintentar'}</Button>{/snippet}
	</Card>
</div>
