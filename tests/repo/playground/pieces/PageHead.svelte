<script lang="ts" module>
	export const piece = {
		title: 'Page head',
		board: '04 Lists',
		states: [
			'Con título',
			'Solo título',
			'De pestaña con ajustes'
		],
		checks: {
			'Con título': '.t-pagehead > .t-iconbtn + h1',
			'Solo título': '.t-pagehead > h1',
			'De pestaña con ajustes': '.t-pagehead--tab > .t-iconbtn[aria-label]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Con título"><header class="t-pagehead"><button type="button" class="t-iconbtn" aria-label="Regresar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z" /></svg></button><h1>Nuevo producto</h1></header></State>
<State name="Solo título"><header class="t-pagehead"><h1>Mis pedidos</h1></header></State>
<State name="De pestaña con ajustes"><header class="t-pagehead t-pagehead--tab"><h1>Inicio</h1><button type="button" class="t-iconbtn" aria-label="Ajustes"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M234-276q51-39 114-61.5T480-360q69 0 132 22.5T726-276q35-41 54.5-93T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 59 19.5 111t54.5 93Zm146.5-204.5Q340-521 340-580t40.5-99.5Q421-720 480-720t99.5 40.5Q620-639 620-580t-40.5 99.5Q539-440 480-440t-99.5-40.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm100-95.5q47-15.5 86-44.5-39-29-86-44.5T480-280q-53 0-100 15.5T294-220q39 29 86 44.5T480-160q53 0 100-15.5ZM523-537q17-17 17-43t-17-43q-17-17-43-17t-43 17q-17 17-17 43t17 43q17 17 43 17t43-17Zm-43-43Zm0 360Z" /></svg></button></header></State>
