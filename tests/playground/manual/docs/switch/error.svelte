<script lang="ts">
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let checked = $state(false);
	let error = $state<string | undefined>(undefined);
	let failed = false;

	function save() {
		if (failed) return (error = undefined);
		failed = true;
		checked = false;
		error = 'No se guardó. Prueba otra vez.';
	}
</script>

<div class="t-group">
	<Switch label="Recibir avisos" detail="Por correo, una vez al día." {error} bind:checked onchange={save} />
	<Switch label="Perfil visible" checked />
</div>
