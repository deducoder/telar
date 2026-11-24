<script lang="ts" module>
	export const piece = {
		title: 'Disclosure',
		board: '05 Surfaces',
		states: [
			'Cerrado',
			'Abierto',
			'Con resumen'
		],
		checks: {
			'Cerrado': '.t-disc-s > button.t-disc[aria-expanded="false"] .t-disc-t > i',
			'Abierto': '.t-disc-s > button.t-disc[aria-expanded="true"]',
			'Con resumen': '.t-disc .t-disc-t > i'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Disclosure from '../../../../components/Disclosure.svelte';
</script>

<State name="Cerrado"><Disclosure title="Detalles de envío" count={3}><p class="t-help">Entregamos de lunes a viernes.</p></Disclosure></State>
<State name="Abierto"><Disclosure title="Detalles de envío" count={3} open><p class="t-help">Entregamos de lunes a viernes.</p></Disclosure></State>
<State name="Con resumen"><Disclosure title="Días de entrega" summary="Todos"><p class="t-help">Elige los días.</p></Disclosure></State>
