<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';

	/** The row in the middle, as it looks while it is pressed. */
	const pressed = (place: HTMLElement) => place.querySelectorAll('a')[1].classList.add('is-active');
</script>

<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 16px">
	<div style="display:flex;flex-direction:column;gap:8px;min-width:0">
		<a class="t-row" href="#"><span>Datos de acceso<small>Correo y contraseña</small></span><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
		<span class="t-help">Fila suelta</span>
	</div>
	<div style="display:flex;flex-direction:column;gap:8px;min-width:0">
		<a class="t-row is-active" href="#"><span>Datos de acceso<small>Correo y contraseña</small></span><svg aria-hidden="true" class="t-ico" viewBox="0 -960 960 960"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"></path></svg></a>
		<span class="t-help">Fila suelta, al tocar</span>
	</div>
	<div style="display:flex;flex-direction:column;gap:8px;min-width:0">
		<List label="Cuenta">
			<ListItem label="Datos de acceso" href="#" />
			<ListItem label="Idioma" href="#" />
			<ListItem label="Avisos" href="#" />
		</List>
		<span class="t-help">Grupo de varias filas</span>
	</div>
	<div style="display:flex;flex-direction:column;gap:8px;min-width:0" {@attach pressed}>
		<List label="Cuenta">
			<ListItem label="Datos de acceso" href="#" />
			<ListItem label="Idioma" href="#" />
			<ListItem label="Avisos" href="#" />
		</List>
		<span class="t-help">Grupo, al tocar</span>
	</div>
	<div style="display:flex;flex-direction:column;gap:8px;min-width:0">
		<List label="Elementos">
			<ListItem label="Elemento" href="#" />
		</List>
		<span class="t-help">Lista con un elemento</span>
	</div>
</div>
