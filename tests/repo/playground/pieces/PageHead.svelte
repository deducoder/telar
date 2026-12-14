<script lang="ts" module>
	export const piece = {
		title: 'Page head',
		board: '06 Navigation',
		states: [
			'With back',
			'Title only',
			'Tab with settings',
			'Tab with two actions',
			'Long title',
			'Tab opened from a page'
		],
		checks: {
			'With back': '.t-pagehead > .t-iconbtn + h1',
			'Title only': '.t-pagehead > h1',
			'Tab with settings': '.t-pagehead--tab > .t-iconbtn[aria-label]',
			'Tab with two actions': '.t-pagehead--tab > .t-headpill > .t-iconbtn + .t-iconbtn',
			'Long title': '.t-pagehead--tab > h1 + .t-headpill',
			'Tab opened from a page': '.t-pagehead > a.t-iconbtn + .t-pagehead--tab > h1 + .t-iconbtn'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="With back"><header class="t-pagehead"><button type="button" class="t-iconbtn" aria-label="Regresar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z" /></svg></button><h1>Nuevo elemento</h1></header></State>
<State name="Title only"><header class="t-pagehead"><h1>Mis elementos</h1></header></State>
<State name="Tab with settings"><header class="t-pagehead t-pagehead--tab"><h1>Inicio</h1><button type="button" class="t-iconbtn" aria-label="Ajustes"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M234-276q51-39 114-61.5T480-360q69 0 132 22.5T726-276q35-41 54.5-93T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 59 19.5 111t54.5 93Zm146.5-204.5Q340-521 340-580t40.5-99.5Q421-720 480-720t99.5 40.5Q620-639 620-580t-40.5 99.5Q539-440 480-440t-99.5-40.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm100-95.5q47-15.5 86-44.5-39-29-86-44.5T480-280q-53 0-100 15.5T294-220q39 29 86 44.5T480-160q53 0 100-15.5ZM523-537q17-17 17-43t-17-43q-17-17-43-17t-43 17q-17 17-17 43t17 43q17 17 43 17t43-17Zm-43-43Zm0 360Z" /></svg></button></header></State>
<State name="Tab with two actions"><header class="t-pagehead t-pagehead--tab"><h1>Solicitudes</h1><div class="t-headpill" role="group" aria-label="Acciones de la página"><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z" /></svg></button><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg></button></div></header></State>
<State name="Long title"><header class="t-pagehead t-pagehead--tab"><h1>Solicitudes de la sucursal del centro histórico de la ciudad, abiertas desde la mañana</h1><div class="t-headpill" role="group" aria-label="Acciones de la página"><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z" /></svg></button><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg></button></div></header></State>
<State name="Tab opened from a page"><header class="t-pagehead"><a class="t-iconbtn" href="#negocio" aria-label="Regresar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z" /></svg></a><div class="t-pagehead t-pagehead--tab"><h1>Secciones</h1><button type="button" class="t-iconbtn" aria-label="Crear"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></header></State>
