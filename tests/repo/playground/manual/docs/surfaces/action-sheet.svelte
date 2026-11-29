<script lang="ts">
	import ActionSheet from '../../../../../../components/ActionSheet/ActionSheet.svelte';

	const actions = [
		{ value: 'editar', label: 'Editar', icon: 'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z' },
		{ value: 'duplicar', label: 'Duplicar', icon: 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z' },
		{ value: 'compartir', label: 'Compartir', icon: 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z' },
		{ value: 'eliminar', label: 'Eliminar', icon: 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z', danger: true }
	];
</script>

<ActionSheet {actions} title="Elemento uno" closeLabel="Cerrar" label="Opciones de Elemento uno" triggerClass="t-btn t-btn--secondary">
	{#snippet trigger()}Opciones{/snippet}
</ActionSheet>
