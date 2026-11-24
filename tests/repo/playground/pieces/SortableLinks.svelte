<script lang="ts" module>
	export const piece = {
		title: 'Sortable links',
		board: '04 Lists',
		states: [
			'Resting',
			'Without help'
		],
		checks: {
			'Resting': '.t-dl > .t-srow > button.t-grip + a.t-dl-row--2[href="#ig"]',
			'Without help': '.t-dl > .t-srow:nth-child(3) > button.t-grip'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import SortableLinks from '../../../../components/SortableLinks.svelte';
</script>

<State name="Resting"><SortableLinks items={[{ id: 'a', label: 'Instagram', detail: '@ceramicalaceiba', href: '#ig' }, { id: 'b', label: 'WhatsApp', href: '#wa' }, { id: 'c', label: 'Sitio web', detail: 'ceramicalaceiba.mx', href: '#web' }]} moveLabel="Mover" announce={(item, pos, total) => item.label + ", posición " + pos + " de " + total} help="Mantén presionado el asa para mover." /></State>
<State name="Without help"><SortableLinks items={[{ id: 'a', label: 'Instagram', detail: '@ceramicalaceiba', href: '#ig' }, { id: 'b', label: 'WhatsApp', href: '#wa' }, { id: 'c', label: 'Sitio web', detail: 'ceramicalaceiba.mx', href: '#web' }]} moveLabel="Mover" announce={(item, pos, total) => item.label + ", posición " + pos + " de " + total} /></State>
