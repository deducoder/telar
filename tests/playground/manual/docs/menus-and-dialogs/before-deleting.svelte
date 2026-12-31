<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Menu from '../../../../../components/Menu/Menu.svelte';

	const items = [
		{ value: 'edit', label: 'Editar' },
		{ value: 'copy', label: 'Duplicar' },
		{ value: 'remove', label: 'Eliminar', danger: true, separated: true }
	];
	let asking = $state(false);
</script>

<div style="display:flex;justify-content:flex-end">
	<Menu {items} label="Opciones de Elemento uno" triggerClass="t-btn t-btn--secondary" onselect={(value) => (asking = value === 'remove')}>
		{#snippet trigger()}Opciones{/snippet}
	</Menu>
</div>
<Dialog bind:open={asking} role="alertdialog" label="¿Eliminar Elemento uno?">
	{#snippet header()}<h2 style="text-align:center">¿Eliminar Elemento uno?</h2>{/snippet}
	<p style="margin:0;text-align:center;color:var(--text-muted)">No se puede deshacer.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (asking = false)}>Cancelar</Button>
			<Button variant="destructive" onclick={() => (asking = false)}>Eliminar</Button>
		</div>
	{/snippet}
</Dialog>
