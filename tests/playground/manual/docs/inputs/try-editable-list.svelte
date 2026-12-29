<script lang="ts">
	import EditableList from '../../../../../components/EditableList/EditableList.svelte';

	interface Row {
		id: string;
		name: string;
		amount?: string;
		error?: { field: 'name' | 'amount'; text: string };
	}
	let { rows = [], ...props }: { rows?: Row[]; [prop: string]: any } = $props();
</script>

<form class="t-field" onsubmit={(event) => event.preventDefault()}>
	<span class="t-label">Tamaños</span>
	<EditableList nameLabel="Nombre" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar" {...props} bind:rows />
</form>
