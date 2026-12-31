import type { Attempt, Chosen } from '../../attempt';

const none = ({ pick }: Chosen) => pick.Estado === 'Sin estado';
const given = { done: 'Hecho', running: 'En curso', waiting: 'En espera', scheduled: 'Programado', paused: 'En pausa', failed: 'Falló', attention: 'Requiere atención', disabled: 'Apagado' };
const of = (status: keyof typeof given) => ({ status, label: given[status] });

export const attempt: Attempt = {
	tall: 24,
	picks: [
		{ name: 'Estado', prop: 'status, label', options: [['En curso', of('running')], ['Hecho', of('done')], ['En espera', of('waiting')], ['Programado', of('scheduled')], ['En pausa', of('paused')], ['Falló', of('failed')], ['Requiere atención', of('attention')], ['Apagado', of('disabled')], ['Sin estado', { label: 'Nuevo' }]] },
		{ name: 'Tono', prop: 'tone', options: [['Neutral', {}], ['Acento', { tone: 'accent' }], ['Borrador', { tone: 'draft' }]], off: (chosen) => !none(chosen) && 'Con un estado, el estado pone el tono' },
		{ name: 'Aviso al lector', prop: 'role', options: [['Ninguno', {}], ['Cambia solo', { role: 'status' }], ['Cuenta que corre', { role: 'timer' }]], off: (chosen) => chosen.on['Solo el símbolo'] && !none(chosen) && 'Sin texto es una imagen con su nombre' }
	],
	toggles: [
		{ name: 'Texto largo', prop: 'label', props: { label: 'Requiere atención de quien coordina' } },
		{ name: 'Solo el símbolo', prop: 'compact', props: { compact: true }, off: (chosen) => none(chosen) && 'Solo con un estado' },
		{ name: 'Sin relleno', prop: 'plain', props: { plain: true }, off: (chosen) => chosen.on['Solo el símbolo'] && !none(chosen) && 'El símbolo solo ya va sin relleno' }
	],
	states: {
		control: '.t-badge',
		// The insignia does not answer: the eight statuses are in their own section
		forms: [
			{ name: 'Solo el símbolo', props: { ...of('running'), compact: true } },
			{ name: 'Con relleno', props: of('running') },
			{ name: 'Sin relleno', props: { ...of('running'), plain: true } }
		],
		rows: [{ name: 'Reposo' }]
	}
};
