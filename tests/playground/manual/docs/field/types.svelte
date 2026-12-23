<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';

	const invalidText = () => 'Escribe solo números, como 1,250.';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Field label="Nombre" />
	<Field label="Correo" type="email" />
	<Field label="Sitio web" type="url" />
	<Field label="Teléfono" type="tel" />
	<Field label="Personas" type="number" {invalidText} />
	<Field label="Monto" type="money" {invalidText} />
	<Field label="Descuento" type="percent" {invalidText} />
	<Field label="Contraseña" type="password" />
	<Field label="Buscar" type="search" />
</div>
