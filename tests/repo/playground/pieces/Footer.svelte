<script lang="ts" module>
	export const piece = {
		title: 'Footer',
		board: '06 Page',
		states: [
			'Pie de tienda',
			'Mínimo'
		],
		checks: {
			'Pie de tienda': '.t-foot .top .who',
			'Mínimo': '.t-minifoot > a'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Pie de tienda"><footer class="t-foot"><div class="top"><div class="who"><b>Cerámica La Ceiba</b><span>Hecho a mano en Oaxaca</span></div></div><div class="strip"><div class="fl"><a href="#terminos">Términos y condiciones</a><a href="#privacidad">Aviso de privacidad</a></div><span>2026</span></div></footer></State>
<State name="Mínimo"><div class="t-minifoot"><span>Hecho con Telar</span><a href="#privacidad">Aviso de privacidad</a></div></State>
