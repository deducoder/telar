// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi, beforeEach } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import OverviewCard from '../OverviewCard.svelte';

let mounted: Record<string, unknown> | undefined;
const html = (value: string) => createRawSnippet(() => ({ render: () => value }));
const figures = [
	{ label: 'Personas', value: '128' },
	{ label: 'Hoy', value: '14' },
	{ label: 'Completas', value: '9' }
];

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(OverviewCard, { target: document.body, props: { title: 'Proyecto uno', rule: 'Revisión semanal', status: html('<span class="t-badge t-badge--plain">Activo</span>'), figures, ...props } as never });
	flushSync();
}
const card = () => document.querySelector<HTMLElement>('article.t-card.t-card--act.t-card--overview')!;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('OverviewCard', () => {
	it('puts the name in the head and, in its detail line, the status and then the rule', () => {
		setup();
		const head = card().querySelector('.t-card-head > div')!;
		expect(head.querySelector('h4')!.textContent).toBe('Proyecto uno');
		const detail = head.querySelector(':scope > span')!;
		expect(detail.children[0].textContent).toBe('Activo');
		expect(detail.children[1].textContent).toBe('· Revisión semanal');
	});

	it('shows its figures under the head, each value with its label', () => {
		setup();
		const cells = Array.from(card().querySelectorAll(':scope > dl.t-figs > div'));
		expect(cells.map((cell) => [cell.querySelector('dt')!.textContent, cell.querySelector('dd')!.textContent])).toEqual([
			['Personas', '128'],
			['Hoy', '14'],
			['Completas', '9']
		]);
		expect(card().querySelector('.t-card-sum')).toBeNull();
	});

	it('shows two figures that share a label, each with its own value', () => {
		setup({ figures: [{ label: 'Total', value: '3' }, { label: 'Total', value: '5' }] });
		expect(Array.from(card().querySelectorAll('.t-figs dd')).map((value) => value.textContent)).toEqual(['3', '5']);
	});

	it('gives a thing without figures the line that says when it starts', () => {
		setup({ figures: undefined, note: 'Empieza el lunes 15 de diciembre.' });
		expect(card().querySelector('.t-figs')).toBeNull();
		expect(card().querySelector(':scope > p.t-card-sum')!.textContent).toBe('Empieza el lunes 15 de diciembre.');
	});

	it('carries one icon button, its settings, plain and at the end of the head, which opens them', () => {
		const onsettings = vi.fn();
		setup({ settingsLabel: 'Ajustes de Proyecto uno', onsettings });
		const buttons = card().querySelectorAll('button');
		expect(buttons).toHaveLength(1);
		const button = buttons[0];
		expect(button.matches('.t-card-head > .t-iconbtn.t-iconbtn--plain:last-child')).toBe(true);
		expect(button.getAttribute('aria-label')).toBe('Ajustes de Proyecto uno');
		expect(button.querySelector('svg.t-ico[aria-hidden="true"]')).not.toBeNull();
		expect(button.textContent!.trim()).toBe('');
		button.click();
		expect(onsettings).toHaveBeenCalledTimes(1);
	});

	it('draws no button when the thing has no settings of its own', () => {
		setup();
		expect(card().querySelectorAll('button')).toHaveLength(0);
	});

	it('makes its settings a link to their page when the product gives one, in place of the button', () => {
		setup({ settingsLabel: 'Ajustes de Proyecto uno', settingsHref: '/proyectos/uno/ajustes' });
		expect(card().querySelectorAll('button')).toHaveLength(0);
		const link = card().querySelector<HTMLAnchorElement>('.t-card-head > a.t-iconbtn.t-iconbtn--plain:last-child')!;
		expect(link.getAttribute('href')).toBe('/proyectos/uno/ajustes');
		expect(link.getAttribute('aria-label')).toBe('Ajustes de Proyecto uno');
		expect(link.querySelector('svg.t-ico[aria-hidden="true"]')).not.toBeNull();
		expect(link.textContent!.trim()).toBe('');
	});

	it('calls `onsettings` with the click on the link, which goes on to its page unless the product cancels it', () => {
		const onsettings = vi.fn();
		setup({ settingsHref: '#ajustes', onsettings });
		const link = card().querySelector<HTMLAnchorElement>('.t-card-head > a.t-iconbtn')!;
		const first = new MouseEvent('click', { bubbles: true, cancelable: true });
		link.dispatchEvent(first);
		expect(onsettings).toHaveBeenCalledTimes(1);
		expect(onsettings.mock.calls[0][0]).toBe(first);
		expect(first.defaultPrevented).toBe(false);
		onsettings.mockImplementation((event: MouseEvent) => event.preventDefault());
		const second = new MouseEvent('click', { bubbles: true, cancelable: true });
		link.dispatchEvent(second);
		expect(second.defaultPrevented).toBe(true);
	});

	it('names the settings Ajustes when the product gives no label', () => {
		setup({ onsettings: () => {} });
		expect(card().querySelector('button')!.getAttribute('aria-label')).toBe('Ajustes');
	});
});

describe('OverviewCard, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		forgetDeprecations();
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		warn.mockRestore();
		mode.development = true;
	});

	it('warns once in development that it is removed in v0.16.0, and works the same', () => {
		setup();
		unmount(mounted!);
		document.body.innerHTML = '';
		setup();
		expect(warn.mock.calls).toEqual([['OverviewCard: `OverviewCard` is deprecated, use `Card` and `Figures`; it is removed in v0.16.0.']]);
		expect(card().querySelector('h4')!.textContent).toBe('Proyecto uno');
	});

	it('does not warn in production', () => {
		mode.development = false;
		setup();
		expect(warn).not.toHaveBeenCalled();
	});
});
