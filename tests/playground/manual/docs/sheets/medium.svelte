<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<div class="t-veil"></div>
<div class="t-sheet">
	<span class="grab"></span>
	<div class="t-sheet-head">
		<button class="t-iconbtn" aria-label="Cerrar">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
			</svg>
		</button>
		<div>
			<h4>Título de hoja</h4>
			<span>Subtítulo</span>
		</div>
		<button class="t-iconbtn t-iconbtn--primary" aria-label="Guardar">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
				<path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z" />
			</svg>
		</button>
	</div>
	<div class="t-field">
		<label class="t-label">Nombre</label>
		<input class="t-input" value="Elemento uno" />
	</div>
	<List label="Más" plain>
		<ListItem label="Opciones" value="3" href="#" />
		<ListItem label="Detalles" href="#" />
	</List>
</div>
