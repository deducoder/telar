<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<div class="t-group">
		<dl class="t-dl">
			<div>
				<dt>Etiqueta uno</dt>
				<dd>Valor</dd>
			</div>
			<div>
				<dt>Etiqueta dos</dt>
				<dd>12</dd>
			</div>
			<div>
				<dt>Etiqueta tres</dt>
				<dd>3.5</dd>
			</div>
		</dl>
	</div>
	<div class="t-group">
		<dl class="t-dl">
			<div class="t-dl-2">
				<dt>Dos líneas<small>Detalle que solo se lee</small></dt>
				<dd>12:30</dd>
			</div>
			<div class="t-dl-1">
				<dt>Una línea</dt>
				<dd>Un valor largo que no cabe y termina en puntos suspensivos</dd>
			</div>
		</dl>
	</div>
	<List label="Filas que abren">
		<ListItem label="Ir a una sección" href="#" />
		<ListItem label="Con valor" value="Activo" href="#" />
		<ListItem label="Dos líneas" detail="Detalle de la opción" href="#" />
	</List>
</div>
