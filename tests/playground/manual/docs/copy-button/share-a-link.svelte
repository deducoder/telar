<script lang="ts">
	import Card from '../../../../../components/Card/Card.svelte';
	import CopyButton from '../../../../../components/CopyButton/CopyButton.svelte';

	const link = 'https://ejemplo.com/album/verano';
</script>

<Card title="Comparte el álbum">
	{link}
	{#snippet actions()}
		<CopyButton variant="primary" value={link} label="Copiar enlace" />
	{/snippet}
</Card>
