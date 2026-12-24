<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Field label="Nombre" placeholder="Ana López" help="Como quieres que te llamemos." />
	<Field label="Apodo" optional="opcional" help="Lo ven los demás." maxlength={20} count={(written, max) => `${written} de ${max}`} />
	<Field label="Correo" type="email" value="correo@" error="Falta el dominio del correo." submitted />
	<Field label="Folio" value="A-1024" help="Este dato no se puede cambiar." disabled />
</div>
