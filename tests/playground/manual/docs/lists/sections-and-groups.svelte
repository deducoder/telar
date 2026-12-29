<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';
</script>

<div style="position:relative;display:flex;flex-direction:column;gap:40px">
	<div class="t-section">
		<h4>Información</h4>
		<div style="display:flex;flex-direction:column;gap:16px">
			<div class="t-field">
				<label class="t-label">Nombre</label>
				<input class="t-input" value="Elemento uno" />
			</div>
			<div class="t-field">
				<label class="t-label">Descripción</label>
				<input class="t-input" value="Detalle breve" />
			</div>
		</div>
	</div>
	<List title="Avisos">
		<Switch label="Por correo" checked />
		<Switch label="En el teléfono" />
	</List>
	<List title="Cuenta">
		<ListItem label="Datos de acceso" href="#" />
		<ListItem label="Idioma" value="Español" href="#" />
	</List>
	<span style="position:absolute;top:-8px;bottom:-8px;left:0px;border-left:1px dashed var(--accent);pointer-events:none"></span>
	<span style="position:absolute;top:-8px;bottom:-8px;left:16px;border-left:1px dashed var(--accent);pointer-events:none"></span>
</div>
