// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import CommandPalette from './CommandPalette.svelte';

const actions = [
	{ id: 'theme', title: 'Cambiar tema', detail: 'Claro u oscuro', icon: 'M1 1h1' },
	{ id: 'copy', title: 'Copiar instalación' }
];
const shortcuts = [{ id: 'type', title: 'Typography', detail: 'Foundations', href: '#typography' }];
const texts = { label: 'Buscar', placeholder: 'Buscar o ejecutar', closeLabel: 'Cerrar', actionsLabel: 'Acciones', shortcutsLabel: 'Ir a' };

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
