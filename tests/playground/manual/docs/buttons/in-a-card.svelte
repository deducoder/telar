<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
</script>

<Card title="Acceso al álbum" detail="Hace 2 min">
	Quiere ver las fotos y dejar comentarios.
	{#snippet actions()}
		<Button variant="secondary">Rechazar</Button>
		<Button>Aceptar</Button>
	{/snippet}
</Card>
