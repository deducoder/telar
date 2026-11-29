<script lang="ts" module>
	export const piece = {
		title: 'Optional list',
		board: '04c Disclosure',
		states: [
			'Open',
			'Folded'
		],
		checks: {
			'Open': '.t-disc-s > button.t-disc[aria-expanded="true"] .t-disc-t > i',
			'Folded': '.t-disc-s > button.t-disc[aria-expanded="false"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import OptionalList from '../../../../components/OptionalList/OptionalList.svelte';
</script>

<State name="Open"><OptionalList title="Extras" summary="2 elegidos"><p class="t-help">Extra uno y extra dos.</p></OptionalList></State>
<State name="Folded"><OptionalList title="Extras" summary="2 elegidos" folded><p class="t-help">Extra uno y extra dos.</p></OptionalList></State>
