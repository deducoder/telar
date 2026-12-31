import type { Attempt, Chosen } from '../../attempt';

export const attempt: Attempt = {
	wide: true,
	tall: 48,
	picks: [
		{ name: 'Qué mide', prop: 'label', options: [['Elementos', { label: 'Elementos' }], ['Fotos', { label: 'Fotos' }], ['Espacio usado', { label: 'Espacio usado' }]] },
		{ name: 'Cuánto hay', prop: 'value', options: [['Una parte', { $fill: 'part' }], ['Nada', { $fill: 'none' }], ['Todo', { $fill: 'full' }]] },
		{ name: 'De cuánto', prop: 'max', options: [['De 50', { max: 50 }], ['De 200', { max: 200 }]] }
	],
	toggles: [{ name: 'Dice que está lleno', prop: 'valueLabel', props: { $says: true }, on: true, off: ({ pick }: Chosen) => pick['Cuánto hay'] !== 'Todo' && 'Solo cuando está lleno' }],
	make: ({ label, max, $fill, $says }) => {
		const value = $fill === 'full' ? max : $fill === 'none' ? 0 : Math.round(max * 0.64);
		return { label, value, max, valueLabel: `${value} de ${max}${$says ? ' · lleno' : ''}` };
	},
	states: {
		control: '.t-meter',
		forms: [{ name: 'Elementos', props: { label: 'Elementos', max: 50 } }],
		rows: [
			{ name: 'Vacío', props: { value: 0, valueLabel: '0 de 50' } },
			{ name: 'A la mitad', props: { value: 25, valueLabel: '25 de 50' } },
			{ name: 'Lleno', props: { value: 50, valueLabel: '50 de 50 · lleno' } }
		]
	}
};
