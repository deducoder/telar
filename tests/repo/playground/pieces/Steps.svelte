<script lang="ts" module>
	export const piece = {
		title: 'Steps',
		board: '06c Tracker compact',
		states: [
			'First step',
			'Halfway',
			'Done',
			'Stopped',
			'Compact'
		],
		checks: {
			'First step': '.t-steps > li.now:first-child',
			'Halfway': '.t-steps > li.done + li.now',
			'Done': '.t-steps > li.done:nth-child(3)',
			'Stopped': '.t-steps > li.stop',
			'Compact': '.t-steps--compact > li.now'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="First step"><ol class="t-steps"><li class="now"><span>Datos</span></li><li><span>Detalles</span></li><li><span>Resumen</span></li></ol></State>
<State name="Halfway"><ol class="t-steps"><li class="done"><span>Datos</span></li><li class="now"><span>Detalles</span></li><li><span>Resumen</span></li></ol></State>
<State name="Done"><ol class="t-steps"><li class="done"><span>Datos</span></li><li class="done"><span>Detalles</span></li><li class="done"><span>Resumen</span></li></ol></State>
<State name="Stopped"><ol class="t-steps"><li class="done"><span>Datos</span></li><li class="stop"><span>Detalles</span></li><li><span>Resumen</span></li></ol></State>
<State name="Compact"><ol class="t-steps t-steps--compact" aria-label="Paso 2 de 3"><li class="done"><span>Datos</span></li><li class="now"><span>Detalles</span></li><li><span>Resumen</span></li></ol></State>
