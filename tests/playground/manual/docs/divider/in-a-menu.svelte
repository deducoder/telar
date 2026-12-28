<script lang="ts">
	import Menu from '../../../../../components/Menu/Menu.svelte';
</script>

<div style="display:flex;justify-content:flex-end">
	<Menu
		label="Opciones de Elemento uno"
		triggerClass="t-btn t-btn--secondary"
		items={[
			{ value: 'edit', label: 'Editar' },
			{ value: 'share', label: 'Compartir' },
			{ value: 'remove', label: 'Eliminar', danger: true, separated: true }
		]}
	>
		{#snippet trigger()}Opciones{/snippet}
	</Menu>
</div>
