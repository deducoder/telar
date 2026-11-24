<script lang="ts" module>
	export const piece = {
		title: 'Optional list',
		board: '05 Surfaces',
		states: [
			'Abierta',
			'Plegada'
		],
		checks: {
			'Abierta': '.t-disc-s > button.t-disc[aria-expanded="true"] .t-disc-t > i',
			'Plegada': '.t-disc-s > button.t-disc[aria-expanded="false"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import OptionalList from '../../../../components/OptionalList.svelte';
</script>

<State name="Abierta"><OptionalList title="Extras" summary="2 elegidos"><p class="t-help">Salsa extra y queso.</p></OptionalList></State>
<State name="Plegada"><OptionalList title="Extras" summary="2 elegidos" folded><p class="t-help">Salsa extra y queso.</p></OptionalList></State>
