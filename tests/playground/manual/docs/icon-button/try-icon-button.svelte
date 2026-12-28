<script lang="ts">
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<IconButton label="Compartir" {...props}>
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z" /></svg>
</IconButton>
