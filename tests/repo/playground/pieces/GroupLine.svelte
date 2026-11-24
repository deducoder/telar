<script lang="ts" module>
	export const piece = {
		title: 'Group and line',
		board: '04 Lists',
		states: [
			'Single line',
			'Several lines',
			'Disabled line',
			'With switch',
			'With fields'
		],
		checks: {
			'Single line': '.t-group > .t-line > span > small',
			'Several lines': '.t-group > .t-line + .t-line + .t-line',
			'Disabled line': '.t-line.is-off',
			'With switch': '.t-line .t-switch:checked',
			'With fields': '.t-group > .t-field + .t-field'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Single line"><div class="t-group"><div class="t-line"><span>Notificaciones<small>Pedidos nuevos y mensajes</small></span></div></div></State>
<State name="Several lines"><div class="t-group"><div class="t-line"><span>Nombre</span></div><div class="t-line"><span>Correo</span></div><div class="t-line"><span>Teléfono</span></div></div></State>
<State name="Disabled line"><div class="t-group"><div class="t-line is-off"><span>Entrega a domicilio<small>No disponible hoy</small></span></div></div></State>
<State name="With switch"><div class="t-group"><label class="t-line"><span>Recibir avisos</span><input type="checkbox" class="t-switch" role="switch" checked /></label></div></State>
<State name="With fields"><div class="t-group"><div class="t-field"><label class="t-label" for="g-a">Nombre</label><input id="g-a" class="t-input" value="Café de olla" /></div><div class="t-field"><label class="t-label" for="g-b">Precio</label><input id="g-b" class="t-input" value="45" /></div></div></State>
