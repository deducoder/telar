import type { Attempt, Chosen } from '../../attempt';

const unknown = ({ pick }: Chosen) => pick['Cuánto lleva'] === 'No se sabe' && 'Cuando no se sabe cuánto lleva, no hay nada que leer';

export const attempt: Attempt = {
	wide: true,
	tall: 56,
	picks: [
		{ name: 'Qué avanza', prop: 'label', options: [['Subir fotos', { label: 'Subiendo 3 fotos' }], ['Preparar un archivo', { label: 'Preparando tu archivo' }]] },
		{ name: 'Cuánto lleva', prop: 'value', options: [['Una parte', { $fill: 0.4 }], ['Todo', { $fill: 1 }], ['No se sabe', { $fill: null }]] },
		{ name: 'Dónde termina', prop: 'max', options: [['En 100', {}], ['En 5', { max: 5 }]] }
	],
	toggles: [
		{ name: 'Dice cuánto lleva', prop: 'valueLabel', props: { $says: true }, on: true, off: unknown },
		{ name: 'Falló', prop: 'error', props: { error: 'Se detuvo' } }
	],
	make: ({ $fill, $says, ...props }) => {
		if ($fill === null) return props;
		const max = props.max ?? 100;
		const value = Math.round(max * $fill);
		return { ...props, value, ...($says ? { valueLabel: $fill === 1 ? 'Listo' : max === 100 ? `${value} %` : `${value} de ${max}` } : {}) };
	},
	states: {
		control: '.t-progress',
		forms: [
			{ name: 'Avanza', props: { label: 'Fotos', value: 40, valueLabel: '40 %' } },
			{ name: 'Terminó', props: { label: 'Fotos', value: 100, valueLabel: 'Listo' } },
			{ name: 'Falló', props: { label: 'Fotos', value: 40, error: 'Se detuvo' } }
		],
		rows: [{ name: 'Reposo' }]
	}
};
