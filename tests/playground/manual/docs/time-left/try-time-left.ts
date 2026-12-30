import { written, type Attempt, type Chosen } from '../../attempt';

const short = written('(minutes) => `${minutes} min`', (minutes: number) => `${minutes} min`);
const long = written('(minutes) => `Quedan ${minutes} min`', (minutes: number) => `Quedan ${minutes} min`);
const phrase = written('(minutes) => `Quedan ${minutes} minutos para apartar tu lugar`', (minutes: number) => `Quedan ${minutes} minutos para apartar tu lugar`);

export const attempt: Attempt = {
	tall: 40,
	picks: [
		{ name: 'Le queda', prop: 'minutes', options: [['40 minutos', { minutes: 40 }], ['12 minutos', { minutes: 12 }], ['Nada', { minutes: 0 }]] },
		{ name: 'Avisa a los', prop: 'warnAt', options: [['15 minutos', { warnAt: 15 }], ['5 minutos', { warnAt: 5 }], ['60 minutos', { warnAt: 60 }]] },
		{ name: 'Cómo lo dice', prop: 'label', options: [['Corto', { label: short }], ['Con «Quedan»', { label: long }]] },
		{ name: 'Al terminar', prop: 'expiredLabel', options: [['Terminó', { expiredLabel: 'Terminó' }], ['Cerrado', { expiredLabel: 'Cerrado' }]], off: ({ pick }: Chosen) => pick['Le queda'] !== 'Nada' && 'Solo cuando ya no queda tiempo' }
	],
	toggles: [{ name: 'Frase propia para el lector', prop: 'announce', props: { announce: phrase }, off: ({ pick }: Chosen) => pick['Le queda'] === 'Nada' && 'Ya terminó: no hay aviso' }],
	states: {
		control: '.t-badge',
		forms: [
			{ name: 'En curso', props: { minutes: 40, warnAt: 15, label: short, expiredLabel: 'Terminó' } },
			{ name: 'Cerca del final', props: { minutes: 12, warnAt: 15, label: short, expiredLabel: 'Terminó' } },
			{ name: 'Terminado', props: { minutes: 0, warnAt: 15, label: short, expiredLabel: 'Terminó' } }
		],
		rows: [{ name: 'Reposo' }]
	}
};
