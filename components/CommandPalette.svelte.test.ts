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
