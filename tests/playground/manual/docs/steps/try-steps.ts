import type { Attempt, Props } from '../../attempt';
import { written } from '../../attempt';

const NAMES = ['Recibido', 'Revisión', 'Firma', 'Cierre'];
const WHY: Record<string, string> = { running: 'Tarda unos minutos', failed: 'No se pudo leer el archivo', attention: 'Falta una firma', paused: 'Sigue mañana a las 9:00' };

/** The steps with the second one in `at`, or all of them done. */
const stepsOf = (count: number, at: string, detail: boolean) =>
	NAMES.slice(0, count).map((name, i) => {
		const current = count > 1 ? 1 : 0;
		const status = at === 'done' || i < current ? 'done' : i > current ? 'waiting' : at;
		const says = status === 'done' ? `Listo a las 1${i}:20` : i === current ? WHY[at] : '';
		return { name, ...(detail && says ? { detail: says } : {}), status };
	});

const make = ({ $count = 4, $at = 'running', $detail, ...props }: Props) => ({ steps: stepsOf($count, $at, !!$detail), label: 'Pasos de la solicitud', ...props });
const off = ({ pick }: { pick: Record<string, string> }) => pick.Forma !== 'Vertical' && 'Solo se ve en vertical';

export const attempt: Attempt = {
	shape: 'Forma',
	tall: 280,
	picks: [
		{ name: 'Forma', prop: 'layout', options: [['Vertical', {}], ['Horizontal', { layout: 'horizontal' }], ['Compacta', { layout: 'compact' }]] },
		{ name: 'Paso actual', prop: 'steps', options: [['En curso', {}], ['Con error', { $at: 'failed' }], ['Con aviso', { $at: 'attention' }], ['En pausa', { $at: 'paused' }], ['Terminado', { $at: 'done' }]] },
		{ name: 'Cuántos', prop: 'steps', options: [['Cuatro', {}], ['Tres', { $count: 3 }], ['Uno', { $count: 1 }]] },
		{
			name: 'La cuenta',
			prop: 'countLabel',
			options: [['Dos de cuatro', {}], ['Con la palabra', { countLabel: written('(step, total) => `Paso ${step} de ${total}`', (step: number, total: number) => `Paso ${step} de ${total}`) }]],
			off: ({ pick }) => (pick.Forma !== 'Compacta' ? 'Solo sale en compacta' : pick['Cuántos'] === 'Uno' && 'Con un paso no sale')
		}
	],
	toggles: [{ name: 'Con detalle', prop: 'steps', props: { $detail: true }, on: true, off }],
	make,
	states: {
		control: '.t-step',
		forms: [
			{ name: 'Vertical', props: make({ $count: 3 }) },
			{ name: 'Compacta', props: make({ $count: 3, layout: 'compact' }) }
		],
		rows: [
			{ name: 'En curso' },
			...[['Con error', 'failed'], ['Con aviso', 'attention'], ['En pausa', 'paused'], ['Terminado', 'done']].map(([name, at]) => ({ name, props: { steps: stepsOf(3, at, false) } }))
		]
	}
};
