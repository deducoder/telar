<script lang="ts" module>
	export const piece = {
		title: 'Footer',
		board: '06b Footer',
		states: [
			'Full',
			'Minimal'
		],
		checks: {
			'Full': '.t-foot .top .who',
			'Minimal': '.t-minifoot > a'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Full"><footer class="t-foot"><div class="top"><div class="who"><b class="brand">Espacio Uno</b><span>Una frase corta que presenta el lugar</span></div></div><div class="strip"><div class="fl"><a href="#terminos">Términos y condiciones</a><a href="#privacidad">Aviso de privacidad</a></div><span>2026</span></div></footer></State>
<State name="Minimal"><div class="t-minifoot"><span>Hecho con Telar</span><a href="#privacidad">Aviso de privacidad</a></div></State>
