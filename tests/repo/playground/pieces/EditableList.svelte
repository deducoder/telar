<script lang="ts" module>
	export const piece = {
		title: 'Editable list',
		board: '04 Lists',
		states: [
			'Con productos',
			'Con error',
			'Vacía',
			'En el máximo'
		],
		checks: {
			'Con productos': '.t-rep > .t-rep-row .t-affix > .pre',
			'Con error': '.t-rep .t-help--error',
			'Vacía': '.t-rep > button.t-btn--icon:only-child',
			'En el máximo': '.t-rep > button.t-btn--icon:disabled, .t-rep > button.t-btn--icon[aria-disabled="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import EditableList from '../../../../components/EditableList.svelte';
</script>

<State name="Con productos"><EditableList rows={[{ id: 'r1', name: 'Café de olla', amount: '45' }, { id: 'r2', name: 'Chocolate', amount: '55' }, { id: 'r3', name: '', amount: 'abc', error: { field: 'amount', text: 'Escribe un precio con números' } }].slice(0, 2)} nameLabel="Nombre" amountLabel="Precio" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar producto" prefix="$" help="Puedes ordenar y quitar los productos." announce={(row, pos, total) => row.name + ", posición " + pos + " de " + total} /></State>
<State name="Con error"><EditableList rows={[{ id: 'r1', name: 'Café de olla', amount: '45' }, { id: 'r2', name: 'Chocolate', amount: '55' }, { id: 'r3', name: '', amount: 'abc', error: { field: 'amount', text: 'Escribe un precio con números' } }]} nameLabel="Nombre" amountLabel="Precio" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar producto" prefix="$" help="Puedes ordenar y quitar los productos." announce={(row, pos, total) => row.name + ", posición " + pos + " de " + total} /></State>
<State name="Vacía"><EditableList rows={[]} nameLabel="Nombre" amountLabel="Precio" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar producto" prefix="$" help="Puedes ordenar y quitar los productos." announce={(row, pos, total) => row.name + ", posición " + pos + " de " + total} /></State>
<State name="En el máximo"><EditableList rows={[{ id: 'r1', name: 'Café de olla', amount: '45' }, { id: 'r2', name: 'Chocolate', amount: '55' }, { id: 'r3', name: '', amount: 'abc', error: { field: 'amount', text: 'Escribe un precio con números' } }].slice(0, 2)} nameLabel="Nombre" amountLabel="Precio" moveLabel="Mover" removeLabel="Quitar" addLabel="Agregar producto" prefix="$" help="Puedes ordenar y quitar los productos." announce={(row, pos, total) => row.name + ", posición " + pos + " de " + total} max={2} /></State>
