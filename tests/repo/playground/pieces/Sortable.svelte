<script lang="ts" module>
	export const piece = {
		title: 'Sortable',
		board: '04 Lists',
		states: [
			'Resting',
			'With detail',
			'Single item'
		],
		checks: {
			'Resting': '.t-sort > .it:first-child > button.t-grip[aria-pressed="false"] + span',
			'With detail': '.t-sort > .it > span > small',
			'Single item': '.t-sort > .it.no-grip:only-child'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Sortable from '../../../../components/Sortable/Sortable.svelte';
</script>

<State name="Resting"><Sortable items={[{ id: 'a', label: 'Elemento uno', detail: '12 elementos' }, { id: 'b', label: 'Elemento dos', detail: '8 elementos' }, { id: 'c', label: 'Elemento tres' }]} moveLabel="Mover" announce={(item, pos, total) => item.label + ", posición " + pos + " de " + total} help="Mantén presionado el asa para mover." /></State>
<State name="With detail"><Sortable items={[{ id: 'a', label: 'Elemento uno', detail: '12 elementos' }, { id: 'b', label: 'Elemento dos', detail: '8 elementos' }, { id: 'c', label: 'Elemento tres' }]} moveLabel="Mover" announce={(item, pos, total) => item.label + ", posición " + pos + " de " + total} help="Mantén presionado el asa para mover." /></State>
<State name="Single item"><Sortable items={[{ id: "a", label: "Elemento uno" }]} moveLabel="Mover" announce={(item, pos, total) => item.label + ", posición " + pos + " de " + total} help="Agrega otra para ordenarlas." /></State>
