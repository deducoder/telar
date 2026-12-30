import type { Attempt, Chosen } from '../../attempt';

const field = ({ pick }: Chosen) => pick.Forma === 'De campo';
const small = ({ pick }: Chosen) => pick.Forma === 'Chico';

export const attempt: Attempt = {
	shape: 'Forma',
	// Its name, the control and one line under it
	tall: 114,
	picks: [
		{ name: 'Forma', prop: 'variant', options: [['Suelto', {}], ['Chico', { variant: 'small' }], ['De campo', { variant: 'field' }]] },
		{
			name: 'Los números',
			prop: 'min, max, step, values',
			options: [['De 1 a 10', { min: 1, max: 10, rangeText: 'De 1 a 10.' }], ['De 5 en 5', { min: 5, max: 50, step: 5, rangeText: 'De 5 a 50.' }], ['7, 14 o 30', { values: [7, 14, 30], rangeText: 'De 7 a 30.' }]]
		},
		{ name: 'Al abrir', prop: 'value', options: [['En medio', { $at: 'middle' }], ['En el mínimo', { $at: 'min' }], ['En el máximo', { $at: 'max' }]] },
		{ name: 'Respuesta', prop: 'error, checking, success', options: [['Ninguna', {}], ['Error', { error: 'Ya no hay tantos lugares.' }], ['Revisando', { checking: 'Revisando lugares…' }], ['Comprobado', { success: 'Sí hay lugares.' }]] }
	],
	toggles: [
		{ name: 'Chico en computadora', prop: 'small', props: { small: true }, off: (chosen) => !field(chosen) && 'Solo el de campo' },
		{ name: 'Nombre', prop: 'label', props: { label: 'Personas' }, on: true },
		{ name: 'Ayuda', prop: 'help', props: { help: 'Cuenta también a los niños.' }, on: true, off: (chosen) => small(chosen) && 'El chico vive en su línea' },
		{ name: 'Opcional', prop: 'optional', props: { optional: 'opcional' }, off: (chosen) => (small(chosen) ? 'El chico vive en su línea' : !chosen.on.Nombre && 'Va junto a su nombre') },
		{ name: 'Dice el rango', prop: 'rangeText', props: { $range: true }, on: true, off: (chosen) => small(chosen) && 'El chico vive en su línea' },
		{ name: 'Se oye al llegar al máximo', prop: 'maxText', props: { maxText: 'Ya no caben más' }, off: (chosen) => field(chosen) && 'El de campo no lo usa' },
		{ name: 'Se puede quitar', prop: 'onremove, removeLabel', props: { removes: true, removeLabel: 'Quitar de la lista' }, off: (chosen) => !small(chosen) && 'Solo en el chico' },
		{ name: 'Va en un formulario', prop: 'name', props: { name: 'personas' } }
	],
	make: ({ $at: at, $range: range, rangeText, ...props }) => {
		const { values, min, max } = props as { values?: number[]; min: number; max: number };
		const value = { min: values?.[0] ?? min, max: values?.at(-1) ?? max, middle: values?.[1] ?? (props.step ? 20 : 2) }[at as 'min' | 'max' | 'middle'];
		return { value, ...props, ...(range ? { rangeText } : {}) };
	}
};
