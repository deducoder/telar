<script lang="ts" module>
	export const piece = {
		title: 'Group and line',
		board: '04 Lists',
		states: [
			'Línea sola',
			'Varias líneas',
			'Línea apagada',
			'Con switch',
			'Con campos'
		],
		checks: {
			'Línea sola': '.t-group > .t-line > span > small',
			'Varias líneas': '.t-group > .t-line + .t-line + .t-line',
			'Línea apagada': '.t-line.is-off',
			'Con switch': '.t-line .t-switch:checked',
			'Con campos': '.t-group > .t-field + .t-field'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Línea sola"><div class="t-group"><div class="t-line"><span>Notificaciones<small>Pedidos nuevos y mensajes</small></span></div></div></State>
<State name="Varias líneas"><div class="t-group"><div class="t-line"><span>Nombre</span></div><div class="t-line"><span>Correo</span></div><div class="t-line"><span>Teléfono</span></div></div></State>
<State name="Línea apagada"><div class="t-group"><div class="t-line is-off"><span>Entrega a domicilio<small>No disponible hoy</small></span></div></div></State>
<State name="Con switch"><div class="t-group"><label class="t-line"><span>Recibir avisos</span><input type="checkbox" class="t-switch" role="switch" checked /></label></div></State>
<State name="Con campos"><div class="t-group"><div class="t-field"><label class="t-label" for="g-a">Nombre</label><input id="g-a" class="t-input" value="Café de olla" /></div><div class="t-field"><label class="t-label" for="g-b">Precio</label><input id="g-b" class="t-input" value="45" /></div></div></State>
