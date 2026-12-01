<script lang="ts" module>
	export const piece = {
		title: 'Group and line',
		board: '04 Lists',
		states: [
			'Single line',
			'Several lines',
			'Disabled line',
			'With switch'
		],
		checks: {
			'Single line': '.t-group > .t-line > span > small',
			'Several lines': '.t-group > .t-line + .t-line + .t-line',
			'Disabled line': '.t-line.is-off',
			'With switch': '.t-line .t-switch:checked'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Single line"><div class="t-group"><div class="t-line"><span>Avisos<small>Detalle breve</small></span></div></div></State>
<State name="Several lines"><div class="t-group"><div class="t-line"><span>Nombre</span></div><div class="t-line"><span>Correo</span></div><div class="t-line"><span>Teléfono</span></div></div></State>
<State name="Disabled line"><div class="t-group"><div class="t-line is-off"><span>Elemento<small>No disponible</small></span></div></div></State>
<State name="With switch"><div class="t-group"><label class="t-line"><span>Recibir avisos</span><input type="checkbox" class="t-switch" role="switch" checked /></label></div></State>
