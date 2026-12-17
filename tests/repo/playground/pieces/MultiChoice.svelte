<script lang="ts" module>
	export const piece = {
		title: 'Multi choice',
		board: '02 Selection',
		states: [
			'Few, none chosen',
			'Few, some chosen',
			'Many, none chosen',
			'Many, some chosen'
		],
		checks: {
			'Few, none chosen': '.t-group[role="group"]:has(> .t-line > .t-check:not(:checked)):has(> .t-line.is-off > .t-check:disabled):has(> .t-line.is-off > span > small)',
			'Few, some chosen': '.t-group[role="group"] > .t-line > .t-check:checked',
			'Many, none chosen': '.t-group button.t-dl-row--2[aria-haspopup="dialog"] small',
			'Many, some chosen': '.t-group .t-dl-row--2 b'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import MultiChoice from '../../../../components/MultiChoice/MultiChoice.svelte';
</script>

<State name="Few, none chosen"><MultiChoice options={[{ value: 'a', label: 'Elemento uno' }, { value: 'b', label: 'Elemento dos' }, { value: 'c', label: 'Elemento tres', detail: '4 elementos' }, { value: 'd', label: 'Elemento cuatro', disabled: true, detail: 'No disponible' }]} value={[]} label="Categorías" summary={(c) => c.length ? c.map((o) => o.label).join(", ") : "Ninguna"} count={(n, t) => n + " de " + t} doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Few, some chosen"><MultiChoice options={[{ value: 'a', label: 'Elemento uno' }, { value: 'b', label: 'Elemento dos' }, { value: 'c', label: 'Elemento tres', detail: '4 elementos' }, { value: 'd', label: 'Elemento cuatro', disabled: true, detail: 'No disponible' }]} value={["a","b"]} label="Categorías" summary={(c) => c.length ? c.map((o) => o.label).join(", ") : "Ninguna"} count={(n, t) => n + " de " + t} doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Many, none chosen"><MultiChoice options={[{ value: '0', label: 'Elemento uno' }, { value: '1', label: 'Elemento dos' }, { value: '2', label: 'Elemento tres' }, { value: '3', label: 'Elemento cuatro' }, { value: '4', label: 'Elemento cinco' }, { value: '5', label: 'Elemento seis' }, { value: '6', label: 'Elemento siete' }, { value: '7', label: 'Elemento ocho' }, { value: '8', label: 'Panes' }, { value: '9', label: 'Helados' }]} value={[]} label="Categorías" summary={(c) => c.length ? c.map((o) => o.label).join(", ") : "Ninguna"} count={(n, t) => n + " de " + t} doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Many, some chosen"><MultiChoice options={[{ value: '0', label: 'Elemento uno' }, { value: '1', label: 'Elemento dos' }, { value: '2', label: 'Elemento tres' }, { value: '3', label: 'Elemento cuatro' }, { value: '4', label: 'Elemento cinco' }, { value: '5', label: 'Elemento seis' }, { value: '6', label: 'Elemento siete' }, { value: '7', label: 'Elemento ocho' }, { value: '8', label: 'Panes' }, { value: '9', label: 'Helados' }]} value={["0","2"]} label="Categorías" summary={(c) => c.length ? c.map((o) => o.label).join(", ") : "Ninguna"} count={(n, t) => n + " de " + t} doneLabel="Listo" closeLabel="Cerrar" /></State>
