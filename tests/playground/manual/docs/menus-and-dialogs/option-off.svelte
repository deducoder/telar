<script lang="ts">
	import Menu from '../../../../../components/Menu/Menu.svelte';

	const items = [
		{ value: 'edit', label: 'Editar' },
		{ value: 'publish', label: 'Publicar', off: true, reason: 'Falta una foto' },
		{ value: 'remove', label: 'Eliminar', danger: true, separated: true }
	];
</script>

<div style="display:flex;justify-content:flex-end">
	<Menu {items} label="Opciones de Elemento uno" triggerClass="t-btn t-btn--secondary">
		{#snippet trigger()}Opciones{/snippet}
	</Menu>
</div>
