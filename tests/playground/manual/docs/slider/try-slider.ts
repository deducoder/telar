import { written, type Attempt, type Chosen } from '../../attempt';

const range = ({ pick }: Chosen) => pick['Círculos'] === 'Dos, un rango';
const one = (chosen: Chosen) => range(chosen) && 'Solo con uno';

export const attempt: Attempt = {
	shape: 'Círculos',
	// Its name, the bar, the texts under it and one line more
	tall: 122,
	picks: [
		{ name: 'Círculos', prop: 'range', options: [['Uno', {}], ['Dos, un rango', { range: true }]] },
		{ name: 'Cómo salta', prop: 'min, max, step, values', options: [['De 5 en 5', { min: 5, max: 50, step: 5 }], ['Libre', { max: 50, step: 'any', decimals: 1 }], ['Una lista', { values: [1, 5, 10, 25, 50] }]] },
		{ name: 'Al abrir', prop: 'value, start, end', options: [['En medio', { $at: 'middle' }], ['Al inicio', { $at: 'first' }], ['Al final', { $at: 'last' }]] },
		{ name: 'Dónde va el valor', prop: 'valuePlace', options: [['Junto al nombre', {}], ['Sobre el círculo', { valuePlace: 'thumb' }]], off: one },
		{
			name: 'Cómo se lee',
			prop: 'type, currency, decimals, valueText',
			options: [['Con sus palabras', { valueText: written('(km) => `${km} km`', (km: number) => `${km} km`) }], ['Un número', {}], ['Pesos', { type: 'money' }], ['Dólares, con centavos', { type: 'money', currency: 'USD', decimals: 2 }], ['Porcentaje', { type: 'percent' }]]
		},
		{ name: 'Tamaño', prop: 'size', options: [['Normal, 24', {}], ['Chico, 16', { size: 'small' }]] }
	],
	toggles: [
		{ name: 'Marcas', prop: 'marks', props: { $marks: true } },
		{ name: 'Color desde un punto', prop: 'origin', props: { origin: 25 }, off: one },
		{ name: 'Botones', prop: 'buttons', props: { buttons: true }, off: one },
		{ name: 'Textos en los extremos', prop: 'startText, endText', props: { startText: 'Cerca', endText: 'Lejos' } },
		{ name: 'Distancia mínima', prop: 'minGap', props: { $gap: true }, off: (chosen) => !range(chosen) && 'Solo en un rango' },
		{ name: 'Otra palabra entre los dos', prop: 'separator', props: { separator: 'hasta' }, off: (chosen) => !range(chosen) && 'Solo en un rango' },
		{ name: 'Ayuda', prop: 'help', props: { help: 'Desde donde estás.' } },
		{ name: 'Error', prop: 'error', props: { error: 'No hay nada tan cerca.' } },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } },
		{ name: 'Va en un formulario', prop: 'name, startName, endName', props: { $sent: true } }
	],
	make: ({ $at: at, $sent: sent, $marks: marks, $gap: gap, ...props }) => {
		const listed = !!props.values;
		const last = listed ? 25 : 30;
		const first = props.min ?? (listed ? 1 : 0);
		const [start, end] = { first: [first, 10], middle: [10, last], last: [last, 50] }[at as 'first' | 'middle' | 'last'];
		return {
			...(props.range ? { start, end } : { value: { first, middle: listed ? 10 : 20, last: 50 }[at as 'first' | 'middle' | 'last'] }),
			...props,
			...(props.type === 'money' && !props.currency ? { decimals: 0 } : {}),
			...(sent ? (props.range ? { startName: 'desde', endName: 'hasta' } : { name: 'distancia' }) : {}),
			...(marks ? { marks: props.step === 'any' ? [0, 25, 50] : true } : {}),
			...(gap ? { minGap: listed ? 1 : 5 } : {})
		};
	},
	states: {
		control: 'input',
		forms: [
			{ name: 'Normal', props: { label: 'Distancia', value: 20, max: 50, step: 10, marks: true } },
			{ name: 'Chico', props: { label: 'Distancia', value: 20, max: 50, step: 10, marks: true, size: 'small' } },
			{ name: 'Rango', props: { label: 'Distancia', range: true, start: 10, end: 30, max: 50 } }
		],
		rows: [
			{ name: 'Reposo' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Con error', props: { error: 'No hay nada tan cerca.' } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	}
};
