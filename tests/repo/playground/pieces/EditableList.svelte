<script lang="ts" module>
	export const piece = {
		title: 'Editable list',
		board: '03 Inputs',
		states: [
			'With items',
			'With error',
			'Empty',
			'At maximum'
		],
		checks: {
			'With items': '.t-rep > .t-rep-row .t-affix > .pre',
			'With error': '.t-rep .t-help--error',
			'Empty': '.t-rep > button.t-btn--icon:only-child',
			'At maximum': '.t-rep > button.t-btn--icon:disabled, .t-rep > button.t-btn--icon[aria-disabled="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import EditableList from '../../../../components/EditableList/EditableList.svelte';
</script>

<State name="With items"><EditableList rows={[{ id: 'r1', name: 'Elemento uno', amount: '45' }, { id: 'r2', name: 'Elemento dos', amount: '55' }, { id: 'r3', name: '', amount: 'abc', error: { field: 'amount', text: 'Escribe un monto con números' } }].slice(0, 2)} nameLabel="Nombre" amountLabel="Monto" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar elemento" prefix="$" help="Puedes ordenar y quitar los elementos." announce={(row, pos, total) => row.name + ", posición " + pos + " de " + total} /></State>
<State name="With error"><EditableList rows={[{ id: 'r1', name: 'Elemento uno', amount: '45' }, { id: 'r2', name: 'Elemento dos', amount: '55' }, { id: 'r3', name: '', amount: 'abc', error: { field: 'amount', text: 'Escribe un monto con números' } }]} nameLabel="Nombre" amountLabel="Monto" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar elemento" prefix="$" help="Puedes ordenar y quitar los elementos." announce={(row, pos, total) => row.name + ", posición " + pos + " de " + total} /></State>
<State name="Empty"><EditableList rows={[]} nameLabel="Nombre" amountLabel="Monto" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar elemento" prefix="$" help="Puedes ordenar y quitar los elementos." announce={(row, pos, total) => row.name + ", posición " + pos + " de " + total} /></State>
<State name="At maximum"><EditableList rows={[{ id: 'r1', name: 'Elemento uno', amount: '45' }, { id: 'r2', name: 'Elemento dos', amount: '55' }, { id: 'r3', name: '', amount: 'abc', error: { field: 'amount', text: 'Escribe un monto con números' } }].slice(0, 2)} nameLabel="Nombre" amountLabel="Monto" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar elemento" prefix="$" help="Puedes ordenar y quitar los elementos." announce={(row, pos, total) => row.name + ", posición " + pos + " de " + total} max={2} /></State>
