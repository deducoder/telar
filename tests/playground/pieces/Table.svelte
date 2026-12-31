<script lang="ts" module>
	export const piece = {
		title: 'Table',
		board: 'Table',
		states: ['Default', 'Group', 'Opens', 'Hover', 'Pressed', 'Focus', 'Current', 'Group focus', 'Sorted', 'Chosen', 'Loading', 'Empty', 'In its place', 'Without a title', 'Long texts'],
		checks: {
			'Default': '.t-table:not(.t-table--group) tbody > tr:nth-child(3):last-child',
			'Group': '.t-table--group tfoot > tr > .t-table-key',
			'Opens': '.t-table--opens tbody > .t-table-row a.t-table-open',
			'Hover': 'tr.t-table-row.is-hover',
			'Pressed': 'tr.t-table-row.is-active',
			'Focus': 'tr.t-table-row.is-focus',
			'Current': 'tr.is-current [aria-current="true"]',
			'Group focus': '.t-table--group tr.t-table-row.is-focus',
			'Sorted': 'th[aria-sort="descending"]',
			'Chosen': '.t-table.is-choosing tr.is-chosen .t-check:checked',
			'Loading': 'table[aria-busy="true"] .t-skel',
			'Empty': '.t-table--blank .t-table-empty > .t-empty',
			'In its place': '.t-table--fill > .t-table-box thead',
			'Without a title': 'table[aria-label="Productos"]',
			'Long texts': '.t-table--opens td.t-table-name > small'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Table, { type Column } from '../../../components/Table/Table.svelte';

	const EXPORT = 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z';
	const PAUSE = 'M520-200v-560h240v560H520Zm-320 0v-560h240v560H200Zm400-80h80v-400h-80v400Zm-320 0h80v-400h-80v400Zm0-400v400-400Zm320 0v400-400Z';

	const columns: Column[] = [
		{ key: 'name', label: 'Producto' },
		{ key: 'kind', label: 'Categoría' },
		{ key: 'price', label: 'Precio', type: 'number', format: (value: number) => `$${value}` },
		{ key: 'state', label: 'Estado', type: 'status' }
	];
	const there = { status: 'done', label: 'Disponible' };
	const rows = [
		{ id: 'taza', name: 'Taza de barro', kind: 'Cocina', price: 180, state: there },
		{ id: 'rebozo', name: 'Rebozo de algodón', kind: 'Ropa', price: 950, state: { status: 'attention', label: 'Quedan pocas' } },
		{ id: 'mantel', name: 'Mantel bordado', kind: 'Casa', price: 780, state: { status: 'paused', label: 'En pausa' } }
	];
	const long = [
		{ id: 'uno', name: 'Un nombre tan largo que no cabe en un renglón y baja al siguiente', kind: 'Una categoría que también es larga y sigue', price: 1234567, state: there },
		{ id: 'dos', name: 'Contrato_final_revisado_con_todos_los_cambios_de_enero_version_definitiva', kind: 'Casa', price: 780, state: there }
	];
	const to = (row: { id: string }) => `#${row.id}`;
	const total = { label: 'Total', value: '$1910' };
	let chosen = $state(['rebozo']);

	/** The row in the middle held in a state of the pointer or the keyboard. */
	const held = (name: string) => (place: HTMLElement) => place.querySelectorAll('.t-table-row')[1].classList.add(name);
</script>

<State name="Default"><Table title="Productos" count="3 en total" {columns} {rows} /></State>
<State name="Group"><Table kind="group" title="Ventas de hoy" {columns} {rows} {total} /></State>
<State name="Opens"><Table title="Productos" {columns} {rows} href={to} /></State>
<State name="Hover"><div {@attach held('is-hover')}><Table title="Productos" {columns} {rows} href={to} /></div></State>
<State name="Pressed"><div {@attach held('is-active')}><Table title="Productos" {columns} {rows} href={to} /></div></State>
<State name="Focus"><div {@attach held('is-focus')}><Table title="Productos" {columns} {rows} href={to} /></div></State>
<State name="Current"><Table title="Productos" {columns} {rows} href={to} current="rebozo" /></State>
<State name="Group focus"><div {@attach held('is-focus')}><Table kind="group" title="Ventas de hoy" {columns} {rows} {total} href={to} /></div></State>
<State name="Sorted"><Table title="Productos" {columns} {rows} sort={{ by: 'price', down: true }} /></State>
<!-- Over a box of its own, so its bar on a phone does not go to the foot of the gallery -->
<State name="Chosen"><div class="frame"><Table title="Productos" {columns} {rows} href={to} bind:selected={chosen} actions={[{ label: 'Exportar', icon: EXPORT }, { label: 'Pausar', icon: PAUSE }]} /></div></State>
<State name="Loading"><Table title="Productos" {columns} rows={[]} loading /></State>
<State name="Empty">
	<Table title="Productos" {columns} rows={[]}>
		{#snippet empty()}<div class="t-empty"><h4>Aún no hay productos</h4><p>Los que agregues salen aquí.</p></div>{/snippet}
	</Table>
</State>
<State name="In its place"><div style="height:240px"><Table title="Productos" count="3 en total" {columns} {rows} href={to} fill /></div></State>
<State name="Without a title"><Table label="Productos" {columns} {rows} /></State>
<State name="Long texts"><Table title="Un título que también es largo y no cabe en un renglón" count="2 en total" {columns} rows={long} href={to} /></State>

<style>
	.frame {
		transform: translateZ(0);
		min-height: 420px;
	}
</style>
