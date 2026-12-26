<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';

	let open = $state(false);
</script>

<Button variant="secondary" onclick={() => (open = true)}>Guardar el cambio</Button>
<Dialog bind:open role="alertdialog" label="Se guardó el cambio">
	{#snippet header()}<h2>Se guardó el cambio</h2>{/snippet}
	<p>Lo verás en la lista en unos minutos.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button onclick={() => (open = false)}>Entendido</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	h2,p{ text-align:center}
	p{ margin:0;color:var(--text-muted)}
</style>
