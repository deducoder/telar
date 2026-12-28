<script lang="ts">
	import Tooltip from '../../../../../components/Tooltip/Tooltip.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
</script>

<div class="t-row">
	<span>Recibo de marzo</span>
	<Tooltip text="Todavía no está listo">
		<IconButton label="Descargar recibo de marzo" variant="text" disabled>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z" /></svg>
		</IconButton>
	</Tooltip>
</div>
