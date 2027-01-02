import { written, type Attempt, type Chosen, type Props } from '../../attempt';

const EXPORT = 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z';
const PAUSE = 'M520-200v-560h240v560H520Zm-320 0v-560h240v560H200Zm400-80h80v-400h-80v400Zm-320 0h80v-400h-80v400Zm0-400v400-400Zm320 0v400-400Z';
const EDIT = 'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z';
const DELETE = 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';
const money = written("(value) => `$${value.toLocaleString('es-MX')}`", (value: number) => `$${value.toLocaleString('es-MX')}`);
const pieces = written('(value) => `${value} piezas`', (value: number) => `${value} piezas`);
const page = written('(row) => `#${row.id}`', (row: { id: string }) => `#${row.id}`);

const PRODUCTS = [
	{ id: 'taza', name: 'Taza de barro', kind: 'Cocina', left: 24, price: 180, state: { status: 'done', label: 'Disponible' } },
	{ id: 'rebozo', name: 'Rebozo de algodón', kind: 'Ropa', left: 3, price: 950, state: { status: 'attention', label: 'Quedan pocas' } },
	{ id: 'mantel', name: 'Mantel bordado', kind: 'Casa', left: 9, price: 780, state: { status: 'done', label: 'Disponible' } },
	{ id: 'lampara', name: 'Lámpara de palma', kind: 'Casa', left: 0, price: 1450, state: { status: 'paused', label: 'En pausa' } }
];
const SALES = [
	{ id: 'v1042', name: 'Venta 1042', at: '9:12', pay: 'Efectivo', price: 180, state: { status: 'done', label: 'Cobrada' } },
	{ id: 'v1043', name: 'Venta 1043', at: '10:40', pay: 'Tarjeta', price: 240, state: { status: 'done', label: 'Cobrada' } },
	{ id: 'v1044', name: 'Venta 1044', at: '13:05', pay: 'Tarjeta', price: 780, state: { status: 'failed', label: 'Rechazada' } }
];
const state = { key: 'state', label: 'Estado', type: 'status' };
const COLUMNS = {
	products: [{ key: 'name', label: 'Producto' }, { key: 'kind', label: 'Categoría' }, { key: 'left', label: 'Existencias', format: pieces }, { key: 'price', label: 'Precio', type: 'number', format: money }],
	sales: [{ key: 'name', label: 'Transacción' }, { key: 'at', label: 'Hora' }, { key: 'pay', label: 'Pago' }, { key: 'price', label: 'Monto', type: 'number', format: money }]
};
const same = (...names: string[]) => names.map((name) => ({ value: name, label: name }));
const FILTERS = {
	products: [{ key: 'kind', label: 'Categoría', all: 'Todas las categorías', options: same('Cocina', 'Ropa', 'Casa') }],
	sales: [{ key: 'pay', label: 'Pago', all: 'Todos los pagos', options: same('Efectivo', 'Tarjeta') }]
};
const rowActions = written("() => [{ label: 'Editar', icon: EDIT }, { label: 'Pausar', icon: PAUSE }, { label: 'Quitar', icon: DELETE, danger: true }]", () => [{ label: 'Editar', icon: EDIT }, { label: 'Pausar', icon: PAUSE }, { label: 'Quitar', icon: DELETE, danger: true }]);
const sum = written("(left: Record<string, any>[]) => `$${left.reduce((all, row) => all + row.price, 0).toLocaleString('es-MX')}`", (left: { price: number }[]) => `$${left.reduce((all, row) => all + row.price, 0).toLocaleString('es-MX')}`);
/** A row with the state only when its column is there: the code says no data that is not seen. */
const only = (rows: Props[], withState: boolean) => rows.map(({ state, ...row }) => (withState ? { ...row, state } : row));

const group = ({ pick }: Chosen) => pick['Para qué'] === 'Registros de un grupo';
const blank = ({ pick }: Chosen) => pick.Datos === 'Sin filas' && 'Aquí, cuando hay filas';

const make = ({ $group, $rows, $state, $title, $count, $opens, $chosen, $filters, ...props }: Props): Props => {
	const rows = $rows ? [] : only($group ? SALES : PRODUCTS, !!$state);
	const name = $group ? 'Transacciones' : 'Productos';
	return {
		...($group ? { kind: 'group' } : {}),
		...($title ? { title: name } : { label: name }),
		...($count && !$group ? { count: $rows ? '0 en total' : '4 en total' } : {}),
		columns: [...COLUMNS[$group ? 'sales' : 'products'], ...($state ? [state] : [])],
		rows,
		...($group && !$rows ? { total: { label: 'Cobrado', value: $filters ? sum : '$1,200' } } : {}),
		...($rows === 'loading' ? { loading: true } : {}),
		...($rows === 'empty' ? { blank: true } : {}),
		...($opens === 'page' ? { href: page } : {}),
		...($opens === 'panel' ? { panel: true, current: $rows ? '' : rows[0].id } : {}),
		...($filters ? { filtering: true, filters: FILTERS[$group ? 'sales' : 'products'] } : {}),
		...($chosen ? { choosing: true, selected: [] } : {}),
		...props
	};
};

/** A table with one row, for the states of a row. */
const one = (props: Props): Props => (({ rows, total, ...rest }) => ({ ...rest, rows: rows.slice(0, 1) }))(make({ $opens: 'page', ...props }) as { rows: Props[]; total?: Props });

export const attempt: Attempt = {
	names: { EXPORT, PAUSE, EDIT, DELETE },
	types: { columns: 'Column[]' },
	tall: 440,
	wide: true,
	whole: true,
	picks: [
		{ name: 'Para qué', prop: 'kind, total', options: [['Cosas sueltas', {}], ['Registros de un grupo', { $group: true }]] },
		{ name: 'Datos', prop: 'rows, loading, empty', options: [['Con filas', {}], ['En camino', { $rows: 'loading' }], ['Sin filas', { $rows: 'empty' }]] },
		{ name: 'Al tocar una fila', prop: 'href, onopen, current', options: [['Nada', {}], ['Abre su página', { $opens: 'page' }], ['Abre un panel', { $opens: 'panel' }]], off: blank }
	],
	toggles: [
		{ name: 'Con título', prop: 'title, label', props: { $title: true }, on: true },
		{ name: 'Con cuántas hay', prop: 'count', props: { $count: true }, on: true, off: (chosen) => group(chosen) && 'Un grupo lleva su suma' },
		{ name: 'Con estado', prop: 'columns', props: { $state: true } },
		{ name: 'Del más caro', prop: 'sort', props: { sort: { by: 'price', down: true } }, off: blank },
		{ name: 'Se eligen varias', prop: 'selected', props: { $chosen: true }, off: blank },
		{ name: 'Con acciones', prop: 'actions', props: { actions: [{ label: 'Exportar', icon: EXPORT }, { label: 'Pausar', icon: PAUSE }] }, off: (chosen) => blank(chosen) || (!chosen.on['Se eligen varias'] && 'Con filas que se eligen') },
		{ name: 'Con filtros', prop: 'filters, chosen', props: { $filters: true }, off: blank },
		{ name: 'Con acciones por fila', prop: 'rowActions', props: { rowActions }, off: blank },
		{ name: 'Solo al señalarla', prop: 'quiet', props: { quiet: true }, off: (chosen) => blank(chosen) || (!chosen.on['Con acciones por fila'] && 'Con acciones por fila') },
		{ name: 'En una hoja', prop: 'menus', props: { menus: 'sheet' }, says: () => 'En un teléfono', off: blank }
	],
	make,
	states: {
		control: '.t-table-row',
		forms: [
			{ name: 'Cosas sueltas', props: one({}) },
			{ name: 'Un grupo', props: one({ $group: true }) }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Elegido', props: ({ rows }) => ({ panel: true, current: rows[0].id }) }
		]
	}
};
