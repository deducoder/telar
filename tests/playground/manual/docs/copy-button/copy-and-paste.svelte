<script lang="ts">
	import CopyButton from '../../../../../components/CopyButton/CopyButton.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let pasted = $state<string | null>(null);
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px">
		<CopyButton value="hola@ejemplo.com" label="Copiar correo" />
		<CopyButton small variant="secondary" value="MURAL-27" label="Copiar código" />
	</div>
	<Field label="Pega aquí" bind:value={pasted} />
</div>
