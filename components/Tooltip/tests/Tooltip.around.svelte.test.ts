// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations } from '../../shared/deprecated';
import Tooltip from '../Tooltip.svelte';
import Around from './Around.test.svelte';

let mounted: Record<string, unknown>[] = [];
function setup(props: Record<string, unknown> = {}) {
	const state = $state(props);
	mounted.push(mount(Around, { target: document.body, props: state }));
	flushSync();
	return state;
}
/** Once what changed in the document is seen. */
const told = async () => {
	flushSync();
	await Promise.resolve();
	flushSync();
};
const control = () => document.querySelector('.t-tipped :is(button,input)') as HTMLElement;
const tip = () => document.querySelector('.t-tip') as HTMLElement;
/** The texts that describe an element, in their order. */
const description = (one: Element = control()) => (one.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)!.textContent!.trim());

beforeEach(forgetDeprecations);
afterEach(() => {
	for (const one of mounted) unmount(one);
	mounted = [];
	document.body.innerHTML = '';
	vi.restoreAllMocks();
});

describe('Tooltip around a control', () => {
	it('draws no button: only what it is given and its text', () => {
		setup();
		expect(document.querySelectorAll('button')).toHaveLength(1);
		expect(control().className).toBe('t-btn t-btn--primary');
		expect(tip().textContent!.trim()).toBe('Lo ven todos');
	});

	it('leaves no space after its control, which a sentence would show before its period', () => {
		setup({ kind: 'labelled' });
		expect(tip().previousSibling!.nodeType === Node.TEXT_NODE ? tip().previousSibling!.textContent : '').toBe('');
	});

	it('describes its control with the text, after what the product says of it, also when that changes', async () => {
		const state = setup({ described: 'own' });
		expect(description()).toEqual(['Lo del producto', 'Lo ven todos']);
		state.described = undefined;
		await told();
		expect(description()).toEqual(['Lo ven todos']);
		state.described = 'own';
		await told();
		expect(description()).toEqual(['Lo del producto', 'Lo ven todos']);
	});

	it.each(['button', 'icon', 'field'])('does not say again a text that is already the name of the control: %s', async (kind) => {
		const state = setup({ kind, text: 'Publicar', described: 'own' });
		expect(description()).not.toContain('Publicar');
		state.text = 'Lo ven todos';
		await told();
		expect(description()).toContain('Lo ven todos');
		state.name = 'Lo ven todos';
		await told();
		expect(description()).not.toContain('Lo ven todos');
	});

	it('reads the name of a control from what names it', () => {
		setup({ kind: 'labelled', text: 'Lo del producto' });
		expect(description()).toEqual([]);
	});

	it('describes a group of options, not its first one', () => {
		setup({ kind: 'options' });
		const group = document.querySelector('[role="radiogroup"],fieldset')!;
		expect(description(group)).toContain('Lo ven todos');
		expect(group.querySelector('[role="radio"]')!.hasAttribute('aria-describedby')).toBe(false);
	});

	it('describes the control that takes the place of another one', async () => {
		const state = setup();
		state.kind = 'field';
		await told();
		expect(control().tagName).toBe('INPUT');
		expect(description()).toEqual(['Lo ven todos']);
	});

	it('says nothing while it has no text, and then an IconButton shows its name', async () => {
		const state = setup({ text: '' });
		control().focus();
		flushSync();
		expect([tip().style.visibility, description()]).toEqual(['hidden', []]);
		state.kind = 'icon';
		await told();
		control().focus();
		flushSync();
		expect(document.querySelectorAll('.t-tip')).toHaveLength(1);
		expect([tip().style.visibility, tip().textContent!.trim(), description()]).toEqual(['visible', 'Publicar', []]);
	});
});

describe('Tooltip with more inside', () => {
	it.each(['nested', 'nested two'])('describes the control once with each text and rests: %s', async (kind) => {
		setup({ kind });
		// Two that answer each other would never let this end
		const written = vi.spyOn(Element.prototype, 'setAttribute');
		await new Promise((done) => setTimeout(done));
		expect(written).not.toHaveBeenCalled();
		expect(description().sort()).toEqual(['Dentro', 'Lo ven todos']);
	});

	it('takes the name of an IconButton with it when another control takes its place', async () => {
		const state = setup({ text: '', kind: 'icon', name: 'Borrar' });
		await told();
		expect(tip().textContent!.trim()).toBe('Borrar');
		state.kind = 'button';
		await told();
		control().focus();
		flushSync();
		expect([tip().textContent!.trim(), tip().style.visibility, description()]).toEqual(['', 'hidden', []]);
	});

	it('takes no name from an IconButton that is not its control', async () => {
		setup({ text: '', kind: 'button and icon' });
		await told();
		const [own, copy] = [...document.querySelectorAll<HTMLElement>('.t-tip')].map((one) => one.textContent!.trim()).sort();
		expect([own, copy]).toEqual(['', 'Copiar']);
		expect(description()).toEqual([]);
	});

	it.each(['button', 'nested', 'button and icon'])('leaves nothing looking at the page once it is gone: %s', async (kind) => {
		const alive = new Set<MutationObserver>();
		const { observe, disconnect } = MutationObserver.prototype;
		vi.spyOn(MutationObserver.prototype, 'observe').mockImplementation(function (this: MutationObserver, ...given) {
			// A piece looks at what it draws; Telar also looks at the page for good, which is not of a Tooltip
			if ((given[0] as Element).matches?.('.t-tipped')) alive.add(this);
			return observe.apply(this, given);
		});
		vi.spyOn(MutationObserver.prototype, 'disconnect').mockImplementation(function (this: MutationObserver) {
			alive.delete(this);
			return disconnect.apply(this);
		});
		const state = setup({ kind });
		expect(alive.size).toBeGreaterThan(0);
		state.text = 'Otro texto';
		await told();
		unmount(mounted.pop()!);
		await told();
		expect(alive.size).toBe(0);
	});
});

describe('Tooltip as a button', () => {
	const icon = createRawSnippet(() => ({ render: () => '<svg></svg>' }));

	it('says once in development that IconButton replaces it, and goes on working', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		setup();
		expect(warn).not.toHaveBeenCalled();
		for (const label of ['Uno', 'Dos']) mounted.push(mount(Tooltip, { target: document.body, props: { label, buttonClass: 't-iconbtn t-iconbtn--plain', children: icon } }));
		flushSync();
		expect(warn.mock.calls).toEqual([['Tooltip: `label` is deprecated, use `IconButton`; it is removed in v0.17.0.']]);
		expect([...document.querySelectorAll('.t-iconbtn')].map((one) => [one.getAttribute('aria-label'), one.className])).toEqual([['Uno', 't-iconbtn t-iconbtn--plain'], ['Dos', 't-iconbtn t-iconbtn--plain']]);
	});
});
