<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';

	let open = $state(false);
</script>

<Button variant="secondary" onclick={() => (open = true)}>Eliminar elemento</Button>
<Dialog bind:open role="alertdialog" label="¿Eliminar este elemento?">
	{#snippet header()}<h2>¿Eliminar este elemento?</h2>{/snippet}
	<p>No se puede deshacer.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (open = false)}>Cancelar</Button>
			<Button variant="destructive" onclick={() => (open = false)}>Eliminar</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	h2,p{ text-align:center}
	p{ margin:0;color:var(--text-muted)}
</style>
