<script lang="ts">
	import Divider from '../../../../../components/Divider/Divider.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
</script>

<form style="display:flex;flex-direction:column;gap:16px" onsubmit={(event) => event.preventDefault()}>
	<Field label="Nombre" name="nombre" />
	<Field label="Detalle" name="detalle" />
	<Divider />
	<Field label="Correo de avisos" type="email" name="correo" help="Solo lo usamos para avisarte." />
</form>
