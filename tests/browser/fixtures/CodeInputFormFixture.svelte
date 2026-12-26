<script lang="ts">
	import CodeInput from '../../../components/CodeInput/CodeInput.svelte';
</script>

<form class="telar" method="post">
	<CodeInput label="Código" name="code" />
	<button type="submit">Enviar</button>
</form>
