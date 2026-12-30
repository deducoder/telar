import type { Attempt, Chosen } from '../../attempt';

const ACCOUNT = { label: 'Cuenta' };
const opens = ({ pick }: Chosen) => pick['La fila'] === 'Abre algo';
const says = ({ pick }: Chosen) => pick['La fila'] === 'Dice un dato' && 'No en las que dicen un dato';
/** The second line of each row, by what the rows are. */
const DETAILS: Record<string, string[]> = {
	account: ['Nombre y foto', 'Correo y teléfono', 'Cambiada en marzo'],
	people: ['Diseño', 'Ventas', 'Soporte'],
	switch: ['Un resumen al día', 'Solo lo urgente', 'Al recibir un aviso']
};

export const attempt: Attempt = {
	tall: 264,
	shape: 'La fila',
	picks: [
		{ name: 'La fila', prop: 'href, value', options: [['Abre algo', ACCOUNT], ['Dice un dato', { kind: 'says', label: 'Pedido' }], ['Enciende algo', { kind: 'switch', label: 'Avisos' }]] },
		{ name: 'Al inicio', prop: 'start', options: [['Nada', {}], ['Símbolo', { begins: 'symbol' }], ['Avatar', { begins: 'avatar', label: 'Equipo' }]], off: (chosen) => !opens(chosen) && 'Aquí, en las que abren' }
	],
	toggles: [
		{ name: 'Con detalle', prop: 'detail', props: { $detail: true }, off: says },
		{ name: 'Con título', prop: 'title', props: { title: 'Mi espacio' } },
		{ name: 'Sin fondo', prop: 'plain', props: { plain: true } },
		{ name: 'Una apagada', prop: 'disabled', props: { off: true }, off: says }
	],
	make: ({ $detail, label, ...props }) => {
		const [one, two, three] = DETAILS[props.kind ?? (props.begins === 'avatar' ? 'people' : 'account')] ?? [];
		return {
			...(props.title ? {} : { label }),
			...props,
			...($detail ? { one, two, three } : {}),
			...(props.begins === 'avatar' && !$detail ? { size: 'small' } : {})
		};
	},
	states: {
		// The row in the middle, so both of its lines are seen, or not
		control: 'li:nth-child(2) > .t-dl-row, li:nth-child(2) .t-switch',
		forms: [
			{ name: 'Abre algo', props: ACCOUNT },
			{ name: 'Enciende algo', props: { kind: 'switch', label: 'Avisos' } }
		],
		rows: [{ name: 'Reposo' }, { name: 'Señalado', held: 'is-hover' }, { name: 'Presionado', held: 'is-active' }, { name: 'Foco', held: 'is-focus' }, { name: 'Apagado', props: { off: true } }, { name: 'Error', props: { wrong: 'No se guardó. Inténtalo otra vez.' } }]
	}
};
