// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Steps from '../Steps.svelte';
import { STATUS_SYMBOLS, symbolMarkup, type Status, type StatusTone } from '../../shared/status';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown>) {
	mounted = mount(Steps, { target: document.body, props: props as never });
	flushSync();
	return document.querySelector<HTMLElement>('.t-steps')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

const NAMES = ['Recibido', 'Revisión', 'Firma', 'Entrega'];
const process = (...statuses: Status[]) => statuses.map((status, i) => ({ name: NAMES[i], status }));

/** Draws a status as the component must, to tell which one a symbol is. */
const drawn = (status: Status) => {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.innerHTML = symbolMarkup(status);
	return STATUS_SYMBOLS[status].viewBox + svg.innerHTML;
};
const ALL = Object.keys(STATUS_SYMBOLS) as Status[];
const symbolIn = (place: Element) => {
	const svg = place.querySelector('svg.t-ico');
	return svg ? ALL.find((status) => drawn(status) === svg.getAttribute('viewBox') + svg.innerHTML) : undefined;
};
const toneOf = (step: Element) => [...step.classList].find((one) => one.startsWith('t-step--'))?.slice('t-step--'.length) as StatusTone | undefined;
/** Of each step: its tone and its symbol, and `*` on the one the process is at. */
const read = (list: Element) => [...list.children].map((step) => `${toneOf(step)} ${symbolIn(step)}${step.getAttribute('aria-current') === 'step' ? ' *' : ''}`);

describe('Steps gives each step the symbol and the tone of its status', () => {
	const cases: [what: string, statuses: Status[], steps: string[]][] = [
		['a step is running: those done carry their check in info', ['done', 'running', 'waiting', 'waiting'], ['info done', 'info running *', 'muted waiting', 'muted waiting']],
		['only the last one is left', ['done', 'done', 'done', 'running'], ['info done', 'info done', 'info done', 'info running *']],
		['all of them are done: the whole piece is success', ['done', 'done', 'done', 'done'], ['success done', 'success done', 'success done', 'success done']],
		['two are running: the first one is where it is at', ['done', 'running', 'running', 'waiting'], ['info done', 'info running *', 'info running', 'muted waiting']],
		['one is done after one that waits', ['done', 'waiting', 'done', 'waiting'], ['info done', 'muted waiting', 'info done', 'muted waiting']],
		['none is running', ['done', 'waiting', 'waiting', 'waiting'], ['info done', 'muted waiting', 'muted waiting', 'muted waiting']],
		['one has a date', ['done', 'running', 'scheduled', 'waiting'], ['info done', 'info running *', 'muted scheduled', 'muted waiting']],
		['one cannot be used: the process never ends', ['done', 'done', 'disabled', 'done'], ['info done', 'info done', 'muted disabled', 'info done']]
	];
	it.each(cases)('%s', (_, statuses, steps) => {
		expect(read(show({ steps: process(...statuses) }))).toEqual(steps);
	});

	it('with only one step, finishing it is finishing the process', () => {
		expect(read(show({ steps: process('running') }))).toEqual(['info running *']);
		unmount(mounted!);
		expect(read(show({ steps: process('done') }))).toEqual(['success done']);
	});

	it('draws nothing without steps', () => {
		expect(show({ steps: [] })).toBeNull();
		expect(document.body.querySelector('ol, li, svg')).toBeNull();
	});
});

describe('Steps stops as a whole when one of its steps fails, has a warning or is paused', () => {
	const cases: [what: string, statuses: Status[], steps: string[]][] = [
		['one failed', ['done', 'failed', 'waiting', 'waiting'], ['muted done', 'danger failed *', 'muted paused', 'muted paused']],
		['one has a warning', ['done', 'attention', 'waiting', 'waiting'], ['muted done', 'warning attention *', 'muted paused', 'muted paused']],
		['one is paused', ['done', 'paused', 'waiting', 'waiting'], ['muted done', 'muted paused *', 'muted paused', 'muted paused']],
		['another one was running', ['running', 'failed', 'waiting', 'waiting'], ['muted paused', 'danger failed *', 'muted paused', 'muted paused']],
		['others had a date or cannot be used', ['done', 'attention', 'scheduled', 'disabled'], ['muted done', 'warning attention *', 'muted paused', 'muted disabled']],
		['two of them stop it: the first one is where it is at', ['done', 'attention', 'failed', 'waiting'], ['muted done', 'warning attention *', 'danger failed', 'muted paused']],
		['it is the last one', ['done', 'done', 'done', 'failed'], ['muted done', 'muted done', 'muted done', 'danger failed *']],
		['it is the only one', ['failed'], ['danger failed *']]
	];
	it.each(cases)('%s', (_, statuses, steps) => {
		expect(read(show({ steps: process(...statuses) }))).toEqual(steps);
	});

	it('goes back to info when it is solved', () => {
		const props = $state({ steps: process('done', 'failed', 'waiting', 'waiting') });
		const list = show(props);
		expect(read(list)[0]).toBe('muted done');
		props.steps = process('done', 'running', 'waiting', 'waiting');
		flushSync();
		expect(read(list)).toEqual(['info done', 'info running *', 'muted waiting', 'muted waiting']);
	});

	it('says in the detail of what is left that it is on hold, and not the word of its own status, which is not what is seen', () => {
		const steps = [
			{ name: 'Recibido', detail: 'Lunes 14 de diciembre', status: 'done' },
			{ name: 'Revisión', detail: 'Falta una identificación legible', status: 'failed' },
			{ name: 'Firma', detail: 'Te avisamos por correo', status: 'waiting' }
		];
		const details = (props = {}) => {
			const found = [...show({ steps, ...props }).querySelectorAll('.t-step-t')].map((one) => [one.querySelector('b')!.textContent, one.querySelector('small')!.textContent]);
			unmount(mounted!);
			mounted = undefined;
			return found;
		};
		expect(details()).toEqual([['Recibido, hecho', 'Lunes 14 de diciembre'], ['Revisión, con error', 'Falta una identificación legible'], ['Firma', 'En pausa']]);
		expect(details({ heldLabel: 'En espera' })[2]).toEqual(['Firma', 'En espera']);
	});
});

describe('Steps says of a step the same that it shows, while another one stops the process', () => {
	const cases: [layout: string, held: string][] = [
		['vertical', 'En pausa'],
		['horizontal', ', En pausa'],
		['compact', ', En pausa']
	];
	it.each(cases)('in %s, what was running or waiting is heard on hold', (layout, held) => {
		const list = show({ steps: process('running', 'failed', 'waiting', 'scheduled'), layout });
		expect([...list.children].map((step) => step.textContent!.trim())).toEqual([`Recibido${held}`, 'Revisión, con error', `Firma${held}`, `Entrega${held}`]);
	});
});

describe('Steps in horizontal', () => {
	it('carries a symbol only in the step that stopped the process: the bar says the rest', () => {
		const layout = 'horizontal';
		const cases: [statuses: Status[], steps: string[]][] = [
			[['done', 'running', 'waiting', 'waiting'], ['info undefined', 'info undefined *', 'muted undefined', 'muted undefined']],
			[['done', 'failed', 'waiting', 'waiting'], ['muted undefined', 'danger failed *', 'muted undefined', 'muted undefined']],
			[['done', 'attention', 'waiting', 'waiting'], ['muted undefined', 'warning attention *', 'muted undefined', 'muted undefined']],
			[['done', 'paused', 'waiting', 'waiting'], ['muted undefined', 'muted paused *', 'muted undefined', 'muted undefined']],
			[['done', 'done', 'done', 'done'], ['success undefined', 'success undefined', 'success undefined', 'success undefined']]
		];
		for (const [statuses, steps] of cases) {
			expect(read(show({ steps: process(...statuses), layout })), statuses.join()).toEqual(steps);
			unmount(mounted!);
			mounted = undefined;
		}
	});

	it('reads the same words as in vertical, without the detail', () => {
		const list = show({ steps: [{ name: 'Recibido', detail: 'Lunes', status: 'done' }, { name: 'Revisión', status: 'failed' }], layout: 'horizontal' });
		expect([...list.children].map((step) => step.textContent?.trim())).toEqual(['Recibido, hecho', 'Revisión, con error']);
	});

	it('draws a single step as in vertical: a bar of one segment says nothing', () => {
		const list = show({ steps: process('running'), layout: 'horizontal' });
		expect(list.classList.contains('t-steps--vertical')).toBe(true);
		expect(read(list)).toEqual(['info running *']);
	});
});

describe('Steps in compact', () => {
	const compact = (statuses: Status[], props = {}) => {
		const list = show({ steps: process(...statuses), layout: 'compact', ...props });
		const box = list.parentElement!;
		const line = box.querySelector('.t-steps-line')!;
		const found = { line: `${toneOf(line)} ${symbolIn(line)}`, says: line.textContent!.trim(), symbols: box.querySelectorAll('svg').length, steps: read(list) };
		unmount(mounted!);
		mounted = undefined;
		return found;
	};

	it('brings its own line of text: the symbol, the name of the step it is at, what stopped it and how many there are', () => {
		const cases: [statuses: Status[], line: string, says: string][] = [
			[['done', 'running', 'waiting', 'waiting'], 'info running', 'Revisión, en curso 2 de 4'],
			[['done', 'failed', 'waiting', 'waiting'], 'danger failed', 'Revisión, con error 2 de 4'],
			[['done', 'attention', 'waiting', 'waiting'], 'warning attention', 'Revisión, con aviso 2 de 4'],
			[['done', 'paused', 'waiting', 'waiting'], 'muted paused', 'Revisión, en pausa 2 de 4'],
			[['running', 'failed', 'waiting', 'waiting'], 'danger failed', 'Revisión, con error 2 de 4'],
			[['done', 'running', 'running', 'waiting'], 'info running', 'Revisión, en curso 2 de 4'],
			// The last one when it ended, and the next one when none is running
			[['done', 'done', 'done', 'done'], 'success done', 'Entrega, hecho 4 de 4'],
			[['done', 'waiting', 'waiting', 'waiting'], 'muted waiting', 'Revisión, pendiente 2 de 4'],
			[['done', 'waiting', 'done', 'waiting'], 'muted waiting', 'Revisión, pendiente 2 de 4'],
			[['done', 'scheduled', 'waiting', 'waiting'], 'muted scheduled', 'Revisión, programado 2 de 4'],
			[['done', 'disabled', 'waiting', 'waiting'], 'muted disabled', 'Revisión, deshabilitado 2 de 4'],
			[['done', 'done', 'done', 'disabled'], 'muted disabled', 'Entrega, deshabilitado 4 de 4']
		];
		for (const [statuses, line, says] of cases) expect(compact(statuses), statuses.join()).toMatchObject({ line, says, symbols: 1 });
	});

	it('keeps each step in its list, with its tone and its words, and the one it is at', () => {
		expect(compact(['done', 'failed', 'waiting', 'waiting']).steps).toEqual(['muted undefined', 'danger undefined *', 'muted undefined', 'muted undefined']);
		const list = show({ steps: process('done', 'running'), layout: 'compact', label: 'Tu solicitud' });
		expect(list.getAttribute('aria-label')).toBe('Tu solicitud');
		expect([...list.children].map((step) => step.textContent)).toEqual(['Recibido, hecho', 'Revisión, en curso']);
	});

	it('says the count as the product writes it, and none with a single step', () => {
		expect(compact(['done', 'running'], { countLabel: (step: number, total: number) => `${step}/${total}` }).says).toBe('Revisión, en curso 2/2');
		expect(compact(['running']).says).toBe('Recibido, en curso');
	});

	it('draws nothing without steps', () => {
		show({ steps: [], layout: 'compact' });
		expect(document.body.children.length).toBe(0);
	});
});

describe('Steps, read', () => {
	it('is an ordered list where each step says its name, its status in words and its detail', () => {
		const list = show({
			label: 'Tu solicitud',
			steps: [
				{ name: 'Recibido', detail: 'Lunes 14 de diciembre', status: 'done' },
				{ name: 'Revisión', detail: 'Tarda de 2 a 3 días', status: 'running' },
				{ name: 'Firma', status: 'waiting' }
			]
		});
		expect([list.tagName, list.getAttribute('aria-label')]).toEqual(['OL', 'Tu solicitud']);
		expect([...list.querySelectorAll('b')].map((name) => name.textContent)).toEqual(['Recibido, hecho', 'Revisión, en curso', 'Firma, pendiente']);
		expect([...list.querySelectorAll('small')].map((detail) => detail.textContent)).toEqual(['Lunes 14 de diciembre', 'Tarda de 2 a 3 días', '']);
		expect(list.querySelectorAll('[aria-current="step"]').length).toBe(1);
		for (const svg of list.querySelectorAll('svg')) expect(svg.getAttribute('aria-hidden')).toBe('true');
	});

	it('has a word for each status, that the product can change', () => {
		const words = (statusLabels?: Partial<Record<Status, string>>) =>
			ALL.map((status) => {
				const said = show({ steps: [{ name: 'Paso', status }], statusLabels }).querySelector('b')!.textContent;
				unmount(mounted!);
				mounted = undefined;
				return said;
			});
		expect(words()).toEqual(['Paso, hecho', 'Paso, en curso', 'Paso, pendiente', 'Paso, programado', 'Paso, en pausa', 'Paso, con error', 'Paso, con aviso', 'Paso, deshabilitado']);
		expect(words({ running: 'lo estamos revisando' }).slice(0, 2)).toEqual(['Paso, hecho', 'Paso, lo estamos revisando']);
	});
});
