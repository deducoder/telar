<script lang="ts">
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
</script>

<div class="t-group">
	<div class="t-row">
		<span>Portada</span>
		<IconButton label="Quitar Portada" variant="text" danger>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" /></svg>
		</IconButton>
	</div>
	<div class="t-row">
		<span>Contraportada</span>
		<IconButton label="Quitar Contraportada" variant="text" danger>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" /></svg>
		</IconButton>
	</div>
</div>
