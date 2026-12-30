import type { Attempt, Chosen } from '../../attempt';

const removes = { kind: 'remove' };
const LOOKS = [
	{ name: 'Primaria', props: {} },
	{ name: 'Tonal', props: { variant: 'tonal' } },
	{ name: 'Secundaria', props: { variant: 'secondary' } },
	{ name: 'Terciaria', props: { variant: 'text' } },
	{ name: 'Destructiva', props: { variant: 'destructive', ...removes } }
];
const danger = { danger: true, ...removes };

export const attempt: Attempt = {
	// At full width, with the reason under it
	tall: 76,
	picks: [
		{ name: 'Jerarquía', prop: 'variant', options: LOOKS.map(({ name, props }) => [name, props]) },
		{ name: 'Tamaño', prop: 'small', options: [['Normal', {}], ['Chico', { small: true }]] }
	],
	toggles: [
		{ name: 'Quita algo', prop: 'danger', props: danger, off: ({ pick }: Chosen) => pick['Jerarquía'] !== 'Terciaria' && 'Solo en la terciaria' },
		{ name: 'A todo el ancho', prop: 'block', props: { block: true } },
		{ name: 'Esperando', prop: 'busy, busyLabel', props: { busy: true }, off: ({ on }: Chosen) => on.Desactivado && 'Desactivado no espera' },
		{ name: 'Desactivado', prop: 'disabled', props: { disabled: true } },
		{
			name: 'Con su razón',
			prop: 'disabledReason',
			props: { $reason: true },
			off: ({ on }: Chosen) => !(on.Desactivado && on['A todo el ancho']) && 'Solo desactivado y a todo el ancho'
		}
	],
	states: {
		control: '.t-btn',
		words: true,
		forms: [...LOOKS, { name: 'Quita algo', props: { variant: 'text', ...danger } }].map(({ name, props }) => ({ name, props: { ...props, small: true } })),
		rows: [
			{ name: 'Reposo' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Esperando', props: { busy: true } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	},
	make: ({ $reason: reason, ...props }) => {
		const quits = props.kind === 'remove';
		return {
			...props,
			...(props.busy ? { busyLabel: quits ? 'Quitando' : 'Enviando' } : {}),
			...(reason ? { disabledReason: quits ? 'Es el único que queda.' : 'Escribe un mensaje primero.' } : {})
		};
	}
};
