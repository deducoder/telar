<script lang="ts">
	import Menu from '../../../../../components/Menu/Menu.svelte';

	const items = [
		{ value: 'edit', label: 'Editar' },
		{ value: 'copy', label: 'Duplicar' },
		{ value: 'remove', label: 'Eliminar', danger: true, separated: true }
	];
</script>

<div style="display:flex;justify-content:flex-end;padding-top:216px">
	<Menu {items} label="Opciones de Elemento uno" triggerClass="t-btn t-btn--secondary">
		{#snippet trigger()}Opciones{/snippet}
	</Menu>
</div>
