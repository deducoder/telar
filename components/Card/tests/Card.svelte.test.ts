// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import Card from '../Card.svelte';

let mounted: Record<string, unknown> | undefined;
const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

const actions = createRawSnippet(() => ({ render: () => '<span><button class="t-btn t-btn--secondary">Reject</button><button class="t-btn t-btn--primary">Accept</button></span>' }));
const content = createRawSnippet(() => ({ render: () => '<p>2 × One, 1 × Two</p>' }));
const badge = createRawSnippet(() => ({ render: () => '<span class="t-badge t-badge--warning">12 min</span>' }));

function setup(props: Record<string, unknown> = {}) {
	const onopen = vi.fn();
	mounted = mount(Card, {
		target: document.body,
		props: { title: 'Request 7F3K', detail: '10:41 · 2 min ago', children: content, actions, onopen, ...props }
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

describe('Card with its actions', () => {
	it('puts a badge or an options button at the end of the head', () => {
		setup({ options: badge });
		expect(card().querySelector('.t-card-head > .t-badge')?.textContent).toBe('12 min');
	});

	it('shows one help line in the foot when the card has no actions', () => {
		setup({ actions: undefined, children: undefined, help: 'Delivered with its code' });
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
		click(card().querySelector('p')!);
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

	it('puts the status in the detail line of its head, before the detail, and leaves the end of the head free', () => {
		setup({ status });
		const line = document.querySelector('.t-card-head h4')!.nextElementSibling!;
		expect(line.firstElementChild?.className).toBe('t-badge t-badge--plain t-badge--warning');
		expect(line.children[1].className).toBe('t-card-sub-sep');
		expect(line.lastElementChild!.textContent).toBe('10:41 · 2 min ago');
		expect(line.textContent).toBe('En curso10:41 · 2 min ago');
		expect(document.querySelector('.t-card-head')!.children.length).toBe(1);
	});

	it('shows the status without a detail', () => {
		setup({ status, detail: undefined });
		expect(document.querySelector('.t-card-head h4')!.nextElementSibling!.textContent).toBe('En curso');
	});

	it('keeps the ordinary line of a plain detail when it has no status', () => {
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

	it('draws only the parts it is given', () => {
		draw({ children });
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-body']);
		unmount(mounted!);
		draw({ title: 'Biblioteca' });
		expect(Array.from(card().children).map((c) => c.className)).toEqual(['t-card-head']);
		expect(card().querySelector('h4')!.nextElementSibling).toBeNull();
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
