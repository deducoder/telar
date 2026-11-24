<script lang="ts" module>
	export const piece = {
		title: 'Steps',
		board: '05 Surfaces',
		states: [
			'Primer paso',
			'A la mitad',
			'Terminado',
			'Detenido',
			'Compacto'
		],
		checks: {
			'Primer paso': '.t-steps > li.now:first-child',
			'A la mitad': '.t-steps > li.done + li.now',
			'Terminado': '.t-steps > li.done:nth-child(3)',
			'Detenido': '.t-steps > li.stop',
			'Compacto': '.t-steps--compact > li.now'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Primer paso"><ol class="t-steps"><li class="now"><span>Datos</span></li><li><span>Entrega</span></li><li><span>Pago</span></li></ol></State>
<State name="A la mitad"><ol class="t-steps"><li class="done"><span>Datos</span></li><li class="now"><span>Entrega</span></li><li><span>Pago</span></li></ol></State>
<State name="Terminado"><ol class="t-steps"><li class="done"><span>Datos</span></li><li class="done"><span>Entrega</span></li><li class="done"><span>Pago</span></li></ol></State>
<State name="Detenido"><ol class="t-steps"><li class="done"><span>Datos</span></li><li class="stop"><span>Entrega</span></li><li><span>Pago</span></li></ol></State>
<State name="Compacto"><ol class="t-steps t-steps--compact" aria-label="Paso 2 de 3"><li class="done"><span>Datos</span></li><li class="now"><span>Entrega</span></li><li><span>Pago</span></li></ol></State>
