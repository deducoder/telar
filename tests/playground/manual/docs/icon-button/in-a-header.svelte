<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import HeadPill from '../../../../../components/HeadPill/HeadPill.svelte';
</script>

<AppBar title="Recetas">
	{#snippet actions()}
		<HeadPill label="Acciones de la página">
			<IconButton label="Compartir" variant="text">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z" /></svg>
			</IconButton>
			<IconButton label="Más opciones" variant="text">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>
			</IconButton>
		</HeadPill>
	{/snippet}
</AppBar>
