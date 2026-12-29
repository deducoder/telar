import { written, type Attempt, type Chosen } from '../../attempt';

const ROWS = [
	{ id: 'chico', name: 'Chico', amount: '0' },
	{ id: 'mediano', name: 'Mediano', amount: '15' },
	{ id: 'grande', name: 'Grande', amount: '25' }
];
const empty = ({ pick }: Chosen) => pick.Filas === 'Ninguna';

export const attempt: Attempt = {
	// Three rows with the error of one, its headers, its button and its help
	tall: 372,
	picks: [{ name: 'Filas', prop: 'rows', options: [['Tres', { $rows: 3 }], ['Una', { $rows: 1 }], ['Ninguna', { $rows: 0 }]] }],
	toggles: [
		{ name: 'Con monto', prop: 'amountLabel, prefix', props: { amountLabel: 'Precio extra', prefix: '+$' } },
		{ name: 'Encabezados', prop: 'headers', props: { headers: true }, on: true },
		{ name: 'Una con error', prop: 'rows.error', props: { $error: true }, off: (chosen) => empty(chosen) && 'No hay filas' },
		{ name: 'Dice cuál fila', prop: 'errorLine', props: { errorLine: written('(position, text) => `Fila ${position}: ${text}`', (position: number, text: string) => `Fila ${position}: ${text}`) }, on: true, off: (chosen) => !chosen.on['Una con error'] && 'Solo con un error' },
		{ name: 'Con un máximo', prop: 'max', props: { max: 3 } },
		{ name: 'Se oye qué se agrega', prop: 'addName', props: { addName: 'Agregar tamaño' }, on: true },
		{ name: 'Va en un formulario', prop: 'names', props: { $names: true } }
	],
	make: ({ $rows: count, $error: error, $names: names, ...props }) => {
		const amount = !!props.amountLabel;
		const rows = ROWS.slice(0, count).map((row, at) => {
			const wrong = error && at === Math.min(1, count - 1);
			return {
				id: row.id,
				name: wrong && !amount ? '' : row.name,
				...(amount ? { amount: wrong ? 'quince' : row.amount } : {}),
				...(wrong ? { error: amount ? { field: 'amount', text: 'el precio no es un número' } : { field: 'name', text: 'falta el nombre' } } : {})
			};
		});
		return {
			rows,
			...props,
			...(names ? { names: { name: 'tamano', ...(amount ? { amount: 'precio' } : {}) } } : {}),
			help: props.max ? 'El primero se elige solo. Hasta 3.' : 'El primero se elige solo.',
			announce: written('(row, position, total) => `${row.name}, posición ${position} de ${total}`', (row: { name: string }, position: number, total: number) => `${row.name}, posición ${position} de ${total}`)
		};
	}
};
