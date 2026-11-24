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
			'Few, none chosen': '.t-field[role="group"]:has(.t-choice > .t-check:not(:checked)):has(.t-choice.is-off > .t-check:disabled):has(.x)',
			'Few, some chosen': '.t-field[role="group"] .t-check:checked',
			'Many, none chosen': '.t-group .t-dl-row--2[role="button"][aria-haspopup="dialog"] small',
			'Many, some chosen': '.t-group .t-dl-row--2 b'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import MultiChoice from '../../../../components/MultiChoice.svelte';
</script>

<State name="Few, none chosen"><MultiChoice options={[{ value: 'a', label: 'Bebidas' }, { value: 'b', label: 'Platillos' }, { value: 'c', label: 'Postres', detail: '4 productos' }, { value: 'd', label: 'Entradas', disabled: true }]} value={[]} label="Categorías" summary={(c) => c.length ? c.map((o) => o.label).join(", ") : "Ninguna"} count={(n, t) => n + " de " + t} doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Few, some chosen"><MultiChoice options={[{ value: 'a', label: 'Bebidas' }, { value: 'b', label: 'Platillos' }, { value: 'c', label: 'Postres', detail: '4 productos' }, { value: 'd', label: 'Entradas', disabled: true }]} value={["a","b"]} label="Categorías" summary={(c) => c.length ? c.map((o) => o.label).join(", ") : "Ninguna"} count={(n, t) => n + " de " + t} doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Many, none chosen"><MultiChoice options={[{ value: '0', label: 'Bebidas' }, { value: '1', label: 'Platillos' }, { value: '2', label: 'Postres' }, { value: '3', label: 'Entradas' }, { value: '4', label: 'Ensaladas' }, { value: '5', label: 'Sopas' }, { value: '6', label: 'Tacos' }, { value: '7', label: 'Antojitos' }, { value: '8', label: 'Panes' }, { value: '9', label: 'Helados' }]} value={[]} label="Categorías" summary={(c) => c.length ? c.map((o) => o.label).join(", ") : "Ninguna"} count={(n, t) => n + " de " + t} doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Many, some chosen"><MultiChoice options={[{ value: '0', label: 'Bebidas' }, { value: '1', label: 'Platillos' }, { value: '2', label: 'Postres' }, { value: '3', label: 'Entradas' }, { value: '4', label: 'Ensaladas' }, { value: '5', label: 'Sopas' }, { value: '6', label: 'Tacos' }, { value: '7', label: 'Antojitos' }, { value: '8', label: 'Panes' }, { value: '9', label: 'Helados' }]} value={["0","2"]} label="Categorías" summary={(c) => c.length ? c.map((o) => o.label).join(", ") : "Ninguna"} count={(n, t) => n + " de " + t} doneLabel="Listo" closeLabel="Cerrar" /></State>
