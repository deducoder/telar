// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import Card from '../Card.svelte';

let mounted: Record<string, unknown> | undefined;
const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

const actions = createRawSnippet(() => ({ render: () => '<span><button class="t-btn t-btn--secondary">Reject</button><button class="t-btn t-btn--primary">Accept</button></span>' }));
const badge = createRawSnippet(() => ({ render: () => '<span class="t-badge t-badge--warning">12 min</span>' }));

function setup(props: Record<string, unknown> = {}) {
	const onopen = vi.fn();
	mounted = mount(Card, {
		target: document.body,
		props: { title: 'Request 7F3K', time: '10:41 · 2 min ago', summary: '2 × One, 1 × Two', totalLabel: 'Total', totalHelp: 'Waits for you', total: '$145.00', actions, onopen, ...props }
	});
	flushSync();
	return { onopen };
}

/** A card with only what is given to it. */
function draw(props: Record<string, unknown>) {
	mounted = mount(Card, { target: document.body, props });
	flushSync();
}

const card = () => document.querySelector('article')!;
const click = (el: Element) => {
	el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
	flushSync();
};

beforeEach(() => {
	forgetDeprecations();
	warn.mockClear();
});

afterEach(() => {
	mode.development = true;
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Card fixed', () => {
	it('keeps its head and its menu in place when its height becomes fixed or stops being it', () => {
		const options = createRawSnippet(() => ({ render: () => '<div><button class="t-iconbtn" aria-haspopup="menu" aria-label="Opciones"></button></div>' }));
		const children = createRawSnippet(() => ({ render: () => '<p>Four places left.</p>' }));
		const props = $state<{ title: string; options: typeof options; children?: typeof children; fixed?: boolean; summary?: string }>({ title: 'Request 7F3K', options, children });
		draw(props);
		const head = card().querySelector('.t-card-head')!;
		const button = card().querySelector('button')!;
		button.focus();
		// Told with `fixed`, and by itself when a card without content gets a `summary`
		for (const change of [() => (props.fixed = true), () => (props.fixed = false), () => ((props.fixed = undefined), (props.children = undefined), (props.summary = '2 × One'))]) {
			change();
			flushSync();
			expect(card().querySelector('.t-card-head')).toBe(head);
			expect(card().querySelector('button')).toBe(button);
			expect(document.activeElement).toBe(button);
		}
		expect(card().classList.contains('t-card--fixed')).toBe(true);
	});

	it('is an article t-card--fixed with the head, the summary line, the total and the foot in that order', () => {
		setup();
		expect(card().className).toBe('t-card t-card--act t-card--fixed');
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-head', 't-card-clip']);
		expect(Array.from(card().querySelector('.t-card-clip')!.children).map((c) => c.className)).toEqual(['t-card-sum', 't-total', 't-card-foot']);
	});

	it('writes the title, the time, the summary and the total', () => {
		setup();
		expect(card().querySelector('.t-card-head h4')?.textContent).toBe('Request 7F3K');
		expect(card().querySelector('.t-card-head > div > span')?.textContent).toBe('10:41 · 2 min ago');
		expect(card().querySelector('.t-card-sum')?.textContent).toBe('2 × One, 1 × Two');
		expect(card().querySelector('.t-total > div > span')?.textContent).toBe('Total');
		expect(card().querySelector('.t-total small')?.textContent).toBe('Waits for you');
		expect(card().querySelector('.t-total > span')?.textContent).toBe('$145.00');
	});

	it('puts a badge or an options button at the end of the head', () => {
		setup({ end: badge });
		expect(card().querySelector('.t-card-head > .t-badge')?.textContent).toBe('12 min');
	});

	it('shows one help line in the foot when the card has no actions', () => {
		setup({ actions: undefined, help: 'Delivered with its code' });
		const foot = card().querySelector('.t-card-foot')!;
		expect(foot.querySelector('.t-help')?.textContent).toBe('Delivered with its code');
		expect(foot.querySelector('button')).toBeNull();
	});

	it('has no control to expand', () => {
		setup();
		expect(card().querySelector('[aria-expanded]')).toBeNull();
	});

	it('opens the detail when it is tapped outside its buttons', () => {
		const { onopen } = setup();
		click(card());
		click(card().querySelector('.t-card-sum')!);
		expect(onopen).toHaveBeenCalledTimes(2);
	});

	it('lets its buttons act without opening the detail', () => {
		const { onopen } = setup();
		click(card().querySelector('.t-btn--primary')!);
		expect(onopen).not.toHaveBeenCalled();
	});

	it('opens the detail with Enter or Space on the card, not on a button of it', () => {
		const { onopen } = setup();
		const key = (el: Element, k: string) => {
			el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
			flushSync();
		};
		key(card(), 'Enter');
		key(card(), ' ');
		expect(onopen).toHaveBeenCalledTimes(2);
		key(card().querySelector('.t-btn--primary')!, 'Enter');
		expect(onopen).toHaveBeenCalledTimes(2);
		expect(card().getAttribute('tabindex')).toBe('0');
	});

	it('marks the card whose detail is open with aria-current', () => {
		setup({ current: true });
		expect(card().getAttribute('aria-current')).toBe('true');
		unmount(mounted!);
		document.body.innerHTML = '';
		setup();
		expect(card().hasAttribute('aria-current')).toBe(false);
	});
});

describe('Card with a status', () => {
	const status = createRawSnippet(() => ({ render: () => '<span class="t-badge t-badge--plain t-badge--warning">En curso</span>' }));

	it('puts the status in the detail line of its head, before the time, and leaves the end of the head free', () => {
		setup({ status });
		const line = document.querySelector('.t-card-head h4')!.nextElementSibling!;
		expect(line.firstElementChild?.className).toBe('t-badge t-badge--plain t-badge--warning');
		expect(line.children[1].className).toBe('t-card-sub-sep');
		expect(line.lastElementChild!.textContent).toBe('10:41 · 2 min ago');
		expect(line.textContent).toBe('En curso10:41 · 2 min ago');
		expect(document.querySelector('.t-card-head')!.children.length).toBe(1);
	});

	it('shows the status without a time', () => {
		setup({ status, time: undefined });
		expect(document.querySelector('.t-card-head h4')!.nextElementSibling!.textContent).toBe('En curso');
	});

	it('keeps the ordinary line of a plain time when it has no status', () => {
		setup();
		expect(document.querySelector('.t-card-head h4')!.nextElementSibling!.outerHTML).toBe('<span>10:41 · 2 min ago</span>');
	});
});

describe('Card with its head, its content and its actions', () => {
	const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));
	const status = html('<span class="t-badge t-badge--plain">En curso</span>');
	const options = html('<button class="t-iconbtn" aria-label="Opciones"></button>');
	const children = html('<p>Faltan dos documentos.</p>');

	it('puts title, detail, status and options in the head, its content under it and its actions at the end', () => {
		draw({ title: 'Permiso de obra', detail: 'Vence el 30', status, options, children, actions });
		expect(card().className).toBe('t-card');
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-head', 't-card-body', 't-card-foot']);
		const [head, body, foot] = Array.from(card().children);
		expect(head.querySelector('h4')?.textContent).toBe('Permiso de obra');
		expect(Array.from(head.querySelector('h4')!.nextElementSibling!.children, (c) => [c.className, c.textContent])).toEqual([['t-badge t-badge--plain', 'En curso'], ['t-card-sub-sep', ''], ['', 'Vence el 30']]);
		expect(head.lastElementChild!.getAttribute('aria-label')).toBe('Opciones');
		expect(body.innerHTML).toContain('<p>Faltan dos documentos.</p>');
		expect(foot.querySelectorAll('button')).toHaveLength(2);
		expect(warn).not.toHaveBeenCalled();
	});

	it('works with no summary, total or totalLabel, and draws only the parts it is given', () => {
		draw({ children });
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-body']);
		unmount(mounted!);
		draw({ title: 'Biblioteca' });
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-head']);
		expect(card().querySelector('h4')!.nextElementSibling).toBeNull();
	});

	it('is as tall as what it holds, and of the fixed height only when it is asked for', () => {
		draw({ title: 'Biblioteca', children, fixed: true });
		expect(card().classList.contains('t-card--fixed')).toBe(true);
		unmount(mounted!);
		draw({ title: 'Biblioteca', summary: '2 × One', children });
		expect(card().classList.contains('t-card--fixed')).toBe(false);
	});

	it('draws no heading for a title with nothing to read', () => {
		draw({ title: '  ', children });
		expect(card().querySelector('h4')).toBeNull();
	});

	it('takes the focus only when it opens something', () => {
		draw({ title: 'Biblioteca', children });
		expect(card().hasAttribute('tabindex')).toBe(false);
		unmount(mounted!);
		draw({ title: 'Biblioteca', children, onopen: () => {} });
		expect(card().getAttribute('tabindex')).toBe('0');
	});
});

describe('the props Card had before, deprecated', () => {
	const REPLACED = { summary: 'children', total: 'children', totalLabel: 'children', time: 'detail', end: 'options', totalHelp: 'children' };

	it('draws them as before and warns once for each in development, with what replaces it and the version that removes it', () => {
		setup({ end: badge });
		expect(card().className).toBe('t-card t-card--act t-card--fixed');
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-head', 't-card-clip']);
		expect(Array.from(card().querySelector('.t-card-clip')!.children).map((c) => c.className)).toEqual(['t-card-sum', 't-total', 't-card-foot']);
		unmount(mounted!);
		setup({ end: badge });
		expect(warn.mock.calls.map(([text]) => text).sort()).toEqual(Object.entries(REPLACED).map(([name, now]) => `Card: \`${name}\` is deprecated, use \`${now}\`; it is removed in v0.16.0.`).sort());
	});

	it('keeps its head and its heading with an empty title, as before', () => {
		setup({ title: '', time: undefined });
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-head', 't-card-clip']);
		expect(Array.from(card().querySelector('.t-card-clip')!.children).map((c) => c.className)).toEqual(['t-card-sum', 't-total', 't-card-foot']);
		expect(card().querySelector('.t-card-head h4')?.textContent).toBe('');
	});

	it('gives way to the new name when a card has both: `detail` over `time`, `options` over `end`', () => {
		const options = createRawSnippet(() => ({ render: () => '<button class="t-iconbtn" aria-label="Opciones"></button>' }));
		setup({ detail: 'Vence el 30', time: '10:41' });
		expect(card().querySelector('h4')!.nextElementSibling!.outerHTML).toBe('<span>Vence el 30</span>');
		unmount(mounted!);
		setup({ options, end: badge });
		expect(card().querySelector('.t-card-head')!.children).toHaveLength(2);
		expect(card().querySelector('.t-card-head')!.lastElementChild!.getAttribute('aria-label')).toBe('Opciones');
	});

	it('warns only for the ones a product passes', () => {
		draw({ title: 'Request 7F3K', summary: '2 × One' });
		expect(warn).toHaveBeenCalledTimes(1);
	});

	it('does not warn in production', () => {
		mode.development = false;
		setup({ end: badge });
		expect(warn).not.toHaveBeenCalled();
	});
});

describe('Card with href', () => {
	const children = createRawSnippet(() => ({ render: () => '<p>Quedan 4 lugares.</p>' }));

	it('links its title, with no focus or press of its own', () => {
		const onopen = vi.fn();
		draw({ title: 'Taller', href: '/taller', children, onopen });
		expect(card().className).toBe('t-card t-card--open');
		expect(card().hasAttribute('tabindex')).toBe(false);
		expect(card().querySelectorAll('a')).toHaveLength(1);
		expect(card().querySelector('h4 > a')!.outerHTML).toBe('<a href="/taller">Taller</a>');
		click(card().querySelector('p')!);
		expect(onopen).not.toHaveBeenCalled();
	});

	it('draws no actions, as a card opens its detail or has buttons, and says so once in development', () => {
		mode.development = false;
		draw({ title: 'Taller', href: '/taller', children, actions });
		expect(card().querySelector('button, .t-card-foot')).toBeNull();
		expect(warn).not.toHaveBeenCalled();
		mode.development = true;
		for (let turn = 0; turn < 2; turn++) {
			unmount(mounted!);
			draw({ title: 'Taller', href: '/taller', children, actions });
		}
		expect(warn.mock.calls).toEqual([['Card: `actions` are not drawn with `href`: a card opens its detail or has buttons. With buttons, take `href` out and put the detail in its `options`.']]);
	});

	for (const [name, title] of [['no title', undefined], ['an empty title', ''], ['a title of spaces', '   ']] as const) {
		it(`draws no link with ${name}, which would leave it without a name, and says so once in development`, () => {
			mode.development = false;
			draw({ title, href: '/taller', children });
			expect(card().className).toBe('t-card');
			expect(card().querySelector('a')).toBeNull();
			expect(warn).not.toHaveBeenCalled();
			mode.development = true;
			for (let turn = 0; turn < 2; turn++) {
				unmount(mounted!);
				draw({ title, href: '/taller', children });
			}
			expect(warn.mock.calls).toEqual([['Card: `href` needs `title`, which names the link; without it there is no link.']]);
		});
	}

	it('opens with `onopen` when it has no title for the link', () => {
		const onopen = vi.fn();
		draw({ href: '/taller', children, onopen });
		expect(card().querySelector('a')).toBeNull();
		expect(card().getAttribute('tabindex')).toBe('0');
		click(card().querySelector('p')!);
		expect(onopen).toHaveBeenCalledTimes(1);
	});
});

describe('the fixed card, deprecated', () => {
	const told = () => warn.mock.calls.map(([text]) => text);
	beforeEach(() => {
		forgetDeprecations();
		warn.mockClear();
	});
	afterEach(() => {
		mode.development = true;
	});

	it('warns once in development that `fixed` is removed in v0.16.0, and keeps the height', () => {
		draw({ title: 'Biblioteca', fixed: true });
		expect(card().className).toBe('t-card t-card--fixed');
		unmount(mounted!);
		document.body.innerHTML = '';
		draw({ title: 'Biblioteca', fixed: true });
		expect(told()).toEqual(['Card: `fixed` is deprecated; it is removed in v0.16.0.']);
	});

	it('warns of `fixed={false}` too: the prop is what leaves', () => {
		draw({ title: 'Biblioteca', fixed: false });
		expect(told()).toEqual(['Card: `fixed` is deprecated; it is removed in v0.16.0.']);
	});

	it('does not warn of it when a card is fixed only by its default', () => {
		draw({ title: 'Biblioteca', total: '$145.00' });
		expect(card().classList.contains('t-card--fixed')).toBe(true);
		expect(told()).toEqual(['Card: `total` is deprecated, use `children`; it is removed in v0.16.0.']);
	});

	it('keeps `current` on a card without it, with no warning', () => {
		draw({ title: 'Biblioteca', current: true });
		expect(card().getAttribute('aria-current')).toBe('true');
		expect(told()).toEqual([]);
	});

	it('does not warn in production', () => {
		mode.development = false;
		draw({ title: 'Biblioteca', fixed: true });
		expect(told()).toEqual([]);
	});
});
