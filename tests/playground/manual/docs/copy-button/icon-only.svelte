<script lang="ts">
	import CopyButton from '../../../../../components/CopyButton/CopyButton.svelte';
</script>

<div class="t-group">
	<div class="t-line"><span>hola@ejemplo.com<small>Correo</small></span><CopyButton iconOnly value="hola@ejemplo.com" label="Copiar correo" /></div>
	<div class="t-line"><span>55 1234 5678<small>Teléfono</small></span><CopyButton iconOnly value="55 1234 5678" label="Copiar teléfono" /></div>
</div>
