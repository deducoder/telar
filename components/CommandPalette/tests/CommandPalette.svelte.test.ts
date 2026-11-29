// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import CommandPalette from '../CommandPalette.svelte';
import Layer from '../../Layer/Layer.svelte';

const actions = [
	{ id: 'theme', title: 'Cambiar tema', detail: 'Claro u oscuro', icon: 'M1 1h1' },
	{ id: 'copy', title: 'Copiar instalación' }
];
const shortcuts = [{ id: 'type', title: 'Typography', detail: 'Foundations', href: '#typography' }];
const texts = { label: 'Buscar', placeholder: 'Buscar o ejecutar', closeLabel: 'Cerrar', recentLabel: 'Recientes', storageKey: 'telar-palette-test', actionsLabel: 'Acciones', shortcutsLabel: 'Ir a' };

let mounted: Record<string, unknown> | undefined;

async function setup(props: Record<string, unknown> = {}) {
	const onselect = vi.fn();
	mounted = mount(CommandPalette, { target: document.body, props: { ...texts, open: true, actions, shortcuts, onselect, ...props } });
	flushSync();
	await tick();
	return { onselect };
}

const options = () => Array.from(document.querySelectorAll<HTMLElement>('.t-palette [role="option"]'));
const titles = () => options().map((one) => one.querySelector('b')!.textContent);
const groups = () => Array.from(document.querySelectorAll('.t-palette [role="group"]')).map((one) => [one.getAttribute('aria-label'), Array.from(one.querySelectorAll('[role="option"] b')).map((b) => b.textContent)]);
const click = (node: HTMLElement) => {
	// A link of jsdom has nowhere to go: what is checked is that the palette lets the browser follow it
	const event = new MouseEvent('click', { bubbles: true, cancelable: true });
	let followed = false;
	const watch = (seen: Event) => {
		followed = !seen.defaultPrevented;
		seen.preventDefault();
	};
	window.addEventListener('click', watch, { once: true });
	node.dispatchEvent(event);
	flushSync();
	return followed;
};

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	localStorage.clear();
});

describe('CommandPalette with nothing written', () => {
	it('offers the actions and then the shortcuts the product gives, each group under its name', async () => {
		await setup();
		expect(groups()).toEqual([
			['Acciones', ['Cambiar tema', 'Copiar instalación']],
			['Ir a', ['Typography']]
		]);
		expect(options()[0].querySelector('small')!.textContent).toBe('Claro u oscuro');
		expect(options()[1].querySelector('small')).toBeNull();
		expect(options()[0].querySelector('path[d="M1 1h1"]')).not.toBeNull();
	});

	it('leaves out a group with nothing in it, and draws no card with nothing to show', async () => {
		await setup({ shortcuts: [] });
		expect(groups().map(([name]) => name)).toEqual(['Acciones']);
		unmount(mounted!);
		document.body.innerHTML = '';
		await setup({ actions: [], shortcuts: [] });
		expect(document.querySelector('.t-palette-results')).toBeNull();
	});

	it('makes a link of what has an address and a button of what does not', async () => {
		await setup();
		expect(options().map((one) => one.tagName)).toEqual(['BUTTON', 'BUTTON', 'A']);
		expect(options()[2].getAttribute('href')).toBe('#typography');
	});

	it('runs an action that is chosen: it says which one and closes', async () => {
		const { onselect } = await setup();
		click(options()[0]);
		expect(onselect).toHaveBeenCalledExactlyOnceWith(actions[0]);
		expect(options()[0]?.isConnected && document.querySelector('.t-veil')).toBeFalsy();
	});

	it('opens a link that is chosen: the browser follows it, and the product hears which one', async () => {
		const { onselect } = await setup();
		expect(titles()[2]).toBe('Typography');
		expect(click(options()[2])).toBe(true);
		expect(onselect).toHaveBeenCalledExactlyOnceWith(shortcuts[0]);
	});
});

describe('CommandPalette with something written', () => {
	const items = [
		{ id: 'buttons', title: 'Buttons', detail: 'Components', kind: 'Páginas', href: '#buttons' },
		{ id: 'button', title: 'Button', kind: 'Piezas', href: '#button' },
		{ id: 'icon-button', title: 'Icon button', kind: 'Piezas', href: '#icon-button' },
		{ id: 'fab', title: 'Fab', kind: 'Piezas', names: ['floating button'], href: '#fab' }
	];
	const searching = { items, bestLabel: 'Mejor resultado', noResultsLabel: (text: string) => `Sin resultados para «${text}»`, noResultsHint: 'Prueba con otro nombre.' };
	const write = (text: string) => {
		const input = document.querySelector<HTMLInputElement>('.t-palette input')!;
		input.value = text;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
	};

	it('puts the best result first and apart, and groups the rest by their kind', async () => {
		await setup(searching);
		write('butt');
		expect(groups()).toEqual([
			['Mejor resultado', ['Buttons']],
			['Piezas', ['Button', 'Icon button', 'Fab']]
		]);
		expect(options()[0].classList.contains('is-best')).toBe(true);
		expect(options().filter((one) => one.classList.contains('is-best'))).toHaveLength(1);
		expect(options()[0].getAttribute('aria-selected')).toBe('true');
	});

	it('marks the part that matches', async () => {
		await setup(searching);
		write('UTT');
		expect(options()[0].querySelector('b mark')!.textContent).toBe('utt');
		expect(options()[0].querySelector('b')!.textContent).toBe('Buttons');
	});

	it('finds the actions too, in their group after the results', async () => {
		await setup({ ...searching, actions: [...actions, { id: 'gh', title: 'Abrir el repositorio de botones', names: ['button'] }] });
		write('butt');
		expect(groups().at(-1)).toEqual(['Acciones', ['Abrir el repositorio de botones']]);
		write('tema');
		expect(groups()).toEqual([['Mejor resultado', ['Cambiar tema']]]);
	});

	it('says there are no results, with what was written, and offers again once it is erased', async () => {
		await setup(searching);
		write('zzzq');
		expect(options()).toEqual([]);
		expect(document.querySelector('.t-palette .t-empty h4')!.textContent).toBe('Sin resultados para «zzzq»');
		expect(document.querySelector('.t-palette .t-empty p')!.textContent).toBe('Prueba con otro nombre.');
		write('');
		expect(document.querySelector('.t-palette .t-empty')).toBeNull();
		expect(groups().map(([name]) => name)).toEqual(['Acciones', 'Ir a']);
	});

	it('starts empty again the next time it opens', async () => {
		const props = $state({ ...texts, ...searching, actions, shortcuts, open: true });
		mounted = mount(CommandPalette, { target: document.body, props });
		flushSync();
		write('zzzq');
		props.open = false;
		flushSync();
		props.open = true;
		flushSync();
		await tick();
		expect(document.querySelector<HTMLInputElement>('.t-palette input')!.value).toBe('');
	});
});

describe('CommandPalette with a keyboard', () => {
	const input = () => document.querySelector<HTMLInputElement>('.t-palette input')!;
	const press = (key: string, init: KeyboardEventInit = {}, target: EventTarget = input()) => {
		const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
		target.dispatchEvent(event);
		flushSync();
		return event;
	};
	const selected = () => options().findIndex((one) => one.getAttribute('aria-selected') === 'true');

	it('is a combobox that says which result is active', async () => {
		await setup();
		expect(input().getAttribute('role')).toBe('combobox');
		expect(input().getAttribute('aria-expanded')).toBe('true');
		expect(input().getAttribute('aria-controls')).toBe(document.querySelector('.t-palette [role="listbox"]')!.id);
		expect(input().getAttribute('aria-activedescendant')).toBe(options()[0].id);
	});

	it('moves with the arrows, around from one end to the other, without leaving the field', async () => {
		await setup();
		input().focus();
		press('ArrowDown');
		expect(selected()).toBe(1);
		expect(input().getAttribute('aria-activedescendant')).toBe(options()[1].id);
		expect(press('ArrowUp').defaultPrevented).toBe(true);
		press('ArrowUp');
		expect(selected()).toBe(2);
		press('ArrowDown');
		expect(selected()).toBe(0);
		expect(document.activeElement).toBe(input());
	});

	it('chooses the active one with Enter', async () => {
		const { onselect } = await setup();
		press('ArrowDown');
		press('Enter');
		expect(onselect).toHaveBeenCalledExactlyOnceWith(actions[1]);
	});

	it('opens with Ctrl+K and with ⌘K, and keeps the browser from taking them', async () => {
		for (const modifier of ['ctrlKey', 'metaKey']) {
			await setup({ open: false });
			expect(document.querySelector('.t-palette')).toBeNull();
			expect(press('k', { [modifier]: true }, document.body).defaultPrevented, modifier).toBe(true);
			expect(document.querySelector('.t-palette'), modifier).not.toBeNull();
			unmount(mounted!);
			document.body.innerHTML = '';
		}
	});

	it('leaves other shortcuts alone, and all of them with shortcut={false}', async () => {
		await setup({ open: false });
		for (const init of [{}, { ctrlKey: true, shiftKey: true }, { ctrlKey: true, altKey: true }]) {
			expect(press('k', init, document.body).defaultPrevented).toBe(false);
		}
		expect(document.querySelector('.t-palette')).toBeNull();
		unmount(mounted!);
		await setup({ open: false, shortcut: false });
		expect(press('k', { ctrlKey: true }, document.body).defaultPrevented).toBe(false);
		expect(document.querySelector('.t-palette')).toBeNull();
	});

	it('shows the help of the keys the product gives, and none without it', async () => {
		await setup({ hints: ['↑↓ moverte', '↵ abrir', 'esc cerrar'] });
		expect(Array.from(document.querySelectorAll('.t-palette-keys span'), (one) => one.textContent)).toEqual(['↑↓ moverte', '↵ abrir', 'esc cerrar']);
		unmount(mounted!);
		document.body.innerHTML = '';
		await setup();
		expect(document.querySelector('.t-palette-keys')).toBeNull();
	});
});

describe('CommandPalette and what was chosen from it', () => {
	const key = 'telar-palette-test';
	const results = ['Uno', 'Dos', 'Tres', 'Cuatro'].map((title) => ({ id: title.toLowerCase(), title, kind: 'Páginas', href: `#${title}` }));
	const props = { items: results, bestLabel: 'Mejor resultado', noResultsLabel: (text: string) => text, recentLabel: 'Recientes', storageKey: key };

	async function choose(title: string, more: Record<string, unknown> = {}) {
		await setup({ ...props, ...more });
		const input = document.querySelector<HTMLInputElement>('.t-palette input')!;
		input.value = title;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		click(options()[0]);
		unmount(mounted!);
		document.body.innerHTML = '';
		mounted = undefined;
	}
	const recent = () => groups().find(([name]) => name === 'Recientes')?.[1];

	it('offers the last three results chosen from it, the last one first, before the actions and shortcuts, on any page', async () => {
		for (const title of ['Uno', 'Dos', 'Tres', 'Cuatro']) await choose(title);
		await setup(props);
		expect(groups().map(([name]) => name)).toEqual(['Recientes', 'Acciones', 'Ir a']);
		expect(recent()).toEqual(['Cuatro', 'Tres', 'Dos']);
	});

	it('does not repeat one: chosen again, it goes up to the first place', async () => {
		for (const title of ['Uno', 'Dos', 'Uno']) await choose(title);
		await setup(props);
		expect(recent()).toEqual(['Uno', 'Dos']);
	});

	it('keeps a shortcut that was chosen, and never an action', async () => {
		await setup(props);
		click(options()[0]);
		unmount(mounted!);
		document.body.innerHTML = '';
		await setup(props);
		expect(recent()).toBeUndefined();
		click(options()[2]);
		unmount(mounted!);
		document.body.innerHTML = '';
		await setup(props);
		expect(recent()).toEqual(['Typography']);
	});

	it('reads them again each time it opens', async () => {
		const live = $state({ ...texts, ...props, actions, shortcuts, open: true });
		mounted = mount(CommandPalette, { target: document.body, props: live });
		flushSync();
		live.open = false;
		flushSync();
		localStorage.setItem(key, JSON.stringify(['tres']));
		live.open = true;
		flushSync();
		await tick();
		expect(recent()).toEqual(['Tres']);
	});

	it('draws no group of recents without any, nor for what the product no longer gives', async () => {
		await setup(props);
		expect(recent()).toBeUndefined();
		unmount(mounted!);
		document.body.innerHTML = '';
		localStorage.setItem(key, JSON.stringify(['gone', 'dos']));
		await setup(props);
		expect(recent()).toEqual(['Dos']);
	});

	it('ignores what is kept when it is not a list', async () => {
		for (const saved of ['{', '{"a":1}', 'null']) {
			localStorage.setItem(key, saved);
			await setup(props);
			expect(recent(), saved).toBeUndefined();
			expect(groups().map(([name]) => name), saved).toEqual(['Acciones', 'Ir a']);
			unmount(mounted!);
			document.body.innerHTML = '';
			mounted = undefined;
		}
	});

	it('works without recents on a device that cannot keep them', async () => {
		const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('denied');
		});
		const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('denied');
		});
		const { onselect } = await setup(props);
		expect(groups().map(([name]) => name)).toEqual(['Acciones', 'Ir a']);
		click(options()[0]);
		expect(onselect).toHaveBeenCalledOnce();
		read.mockRestore();
		write.mockRestore();
	});
});

describe('CommandPalette in a page that does other things too', () => {
	const typed = async (text: string) => {
		const input = document.querySelector<HTMLInputElement>('.t-palette input')!;
		input.value = text;
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		await tick();
		return input;
	};
	const key = (target: EventTarget, name: string, more: KeyboardEventInit = {}) => {
		const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more });
		target.dispatchEvent(event);
		flushSync();
		return event;
	};
	const more = { bestLabel: 'Mejor resultado', noResultsLabel: (text: string) => `Sin resultados para «${text}»` };

	it('leaves ⌘K to a control that already used it', async () => {
		await setup({ ...more, open: false });
		const editor = document.body.appendChild(document.createElement('textarea'));
		editor.addEventListener('keydown', (event) => event.preventDefault());
		key(editor, 'k', { ctrlKey: true });
		expect(document.querySelector('.t-palette')).toBeNull();
	});

	it('does not open with ⌘K under another layer that is open', async () => {
		await setup({ ...more, open: false });
		const other = mount(Layer, { target: document.body, props: { open: true, label: 'Otra', children: createRawSnippet(() => ({ render: () => '<p>Otra</p>' })) } });
		flushSync();
		await tick();
		key(window, 'k', { ctrlKey: true });
		expect(document.querySelector('.t-palette')).toBeNull();
		unmount(other);
		flushSync();
		await tick();
		key(window, 'k', { ctrlKey: true });
		expect(document.querySelector('.t-palette')).not.toBeNull();
	});

	it('leaves Enter and the arrows to an input method that is composing', async () => {
		const { onselect } = await setup(more);
		const input = await typed('cambiar');
		const enter = key(input, 'Enter', { isComposing: true });
		expect(enter.defaultPrevented).toBe(false);
		expect(onselect).not.toHaveBeenCalled();
		expect(key(input, 'ArrowDown', { isComposing: true }).defaultPrevented).toBe(false);
	});

	it('keeps a row active when the product gives fewer results while it is open', async () => {
		let given = $state.raw(actions);
		mounted = mount(CommandPalette, { target: document.body, props: { ...texts, ...more, open: true, shortcuts: [], get actions() { return given; } } });
		flushSync();
		await tick();
		const input = document.querySelector<HTMLInputElement>('.t-palette input')!;
		key(input, 'ArrowDown');
		given = [actions[0]];
		flushSync();
		await tick();
		expect(options().map((one) => one.getAttribute('aria-selected'))).toEqual(['true']);
		expect(input.getAttribute('aria-activedescendant')).toBe(options()[0].id);
	});

	it('draws a kind that is called as one of its own groups', async () => {
		await setup({ ...more, items: [{ id: 'a', title: 'Cambio de turno', kind: 'Acciones' }, { id: 'b', title: 'Cambio de sede', kind: 'Acciones' }] });
		await typed('cambi');
		expect(groups()).toEqual([['Mejor resultado', ['Cambio de turno']], ['Acciones', ['Cambio de sede']], ['Acciones', ['Cambiar tema']]]);
	});

	it('gives back the entry that was chosen when a result and an action have the same id', async () => {
		const result = { id: 'theme', title: 'Tema', href: '#tema' };
		const { onselect } = await setup({ ...more, items: [result] });
		await typed('tema');
		click(options()[0]);
		expect(onselect.mock.calls[0][0].href).toBe('#tema');
		expect(localStorage.getItem(texts.storageKey)).toBe('["theme"]');
	});

	it('says that nothing matches in a live region that was there before', async () => {
		await setup(more);
		const live = document.querySelector('.t-palette [role="status"]')!;
		expect(live).not.toBeNull();
		expect(live.textContent).toBe('');
		await typed('zzzq');
		expect(document.querySelector('.t-palette [role="status"]')).toBe(live);
		expect(live.textContent).toBe('Sin resultados para «zzzq»');
	});
});
