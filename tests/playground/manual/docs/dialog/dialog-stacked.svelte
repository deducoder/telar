<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';

	let open = $state(false);
</script>

<Button variant="secondary" onclick={() => (open = true)}>Eliminar sección</Button>
<Dialog bind:open role="alertdialog" label="¿Eliminar Sección uno?">
	{#snippet header()}<h2>¿Eliminar Sección uno?</h2>{/snippet}
	<p>Se elimina para siempre. Los elementos que tenga se quedan sin sección.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (open = false)}>Conservar la sección</Button>
			<Button variant="destructive" onclick={() => (open = false)}>Eliminar la sección para siempre</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	h2,p{ text-align:center}
	p{ margin:0;color:var(--text-muted)}
</style>
