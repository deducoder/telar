<script lang="ts">
	import CodeInput from '../../../../../components/CodeInput/CodeInput.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<CodeInput label="Código" help="Solo letras y números." />
	<CodeInput label="Código" value="7F3K" checking="Buscando el código…" />
	<CodeInput label="Código" value="7F3X" error="No hay nada con ese código." />
</div>
