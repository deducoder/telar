<script lang="ts" module>
	export const piece = {
		title: 'Sortable',
		board: '04 Lists',
		states: [
			'En reposo',
			'Con detalle',
			'Un solo elemento'
		],
		checks: {
			'En reposo': '.t-sort > .it:first-child > button.t-grip[aria-pressed="false"] + span',
			'Con detalle': '.t-sort > .it > span > small',
			'Un solo elemento': '.t-sort > .it.no-grip:only-child'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Sortable from '../../../../components/Sortable.svelte';
</script>

<State name="En reposo"><Sortable items={[{ id: 'a', label: 'Bebidas', detail: '12 productos' }, { id: 'b', label: 'Platillos', detail: '8 productos' }, { id: 'c', label: 'Postres' }]} moveLabel="Mover" announce={(item, pos, total) => item.label + ", posición " + pos + " de " + total} help="Mantén presionado el asa para mover." /></State>
<State name="Con detalle"><Sortable items={[{ id: 'a', label: 'Bebidas', detail: '12 productos' }, { id: 'b', label: 'Platillos', detail: '8 productos' }, { id: 'c', label: 'Postres' }]} moveLabel="Mover" announce={(item, pos, total) => item.label + ", posición " + pos + " de " + total} help="Mantén presionado el asa para mover." /></State>
<State name="Un solo elemento"><Sortable items={[{ id: "a", label: "Bebidas" }]} moveLabel="Mover" announce={(item, pos, total) => item.label + ", posición " + pos + " de " + total} help="Agrega otra para ordenarlas." /></State>
