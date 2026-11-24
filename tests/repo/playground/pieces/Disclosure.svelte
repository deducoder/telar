<script lang="ts" module>
	export const piece = {
		title: 'Disclosure',
		board: '05 Surfaces',
		states: [
			'Closed',
			'Open',
			'With summary'
		],
		checks: {
			'Closed': '.t-disc-s > button.t-disc[aria-expanded="false"] .t-disc-t > i',
			'Open': '.t-disc-s > button.t-disc[aria-expanded="true"]',
			'With summary': '.t-disc .t-disc-t > i'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Disclosure from '../../../../components/Disclosure.svelte';
</script>

<State name="Closed"><Disclosure title="Detalles de envío" count={3}><p class="t-help">Entregamos de lunes a viernes.</p></Disclosure></State>
<State name="Open"><Disclosure title="Detalles de envío" count={3} open><p class="t-help">Entregamos de lunes a viernes.</p></Disclosure></State>
<State name="With summary"><Disclosure title="Días de entrega" summary="Todos"><p class="t-help">Elige los días.</p></Disclosure></State>
