<script lang="ts">
	import Card from '../../../../../components/Card/Card.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import TextArea from '../../../../../components/TextArea/TextArea.svelte';
</script>

<Card title="Cuéntanos del mural">
	<TextArea label="Descripción" optional="opcional" help="Sale en la página del mural." maxlength={140} count={(written, max) => `${written} de ${max}`} />
	{#snippet actions()}
		<Button>Publicar</Button>
	{/snippet}
</Card>
