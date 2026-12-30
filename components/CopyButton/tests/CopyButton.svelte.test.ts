// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import CopyButton from '../CopyButton.svelte';

let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	const state = $state({ value: 'hola@example.com', label: 'Copiar', ...props });
	mounted = mount(CopyButton, { target: document.body, props: state as never });
	flushSync();
	return state;
}

const button = () => document.querySelector('button') as HTMLButtonElement;

/** What the button shows: its icon and its text in the place, without the ones that wait. */
const shown = () => [...button().querySelectorAll('.t-swap--text > :not(.is-out)')].map((one) => one.textContent);
const icons = () => [...button().querySelectorAll('.t-swap > svg')].map((one) => !one.classList.contains('is-out'));
const said = () => document.querySelector('[role="status"]')!;

function clipboard(impl: (text: string) => Promise<void> = async () => {}) {
	const writeText = vi.fn(impl);
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	return writeText;
}

async function pass(ms: number) {
	await vi.advanceTimersByTimeAsync(ms);
	flushSync();
}

async function press() {
	button().click();
	await pass(0);
}

beforeEach(() => {
	vi.useFakeTimers();
	clipboard();
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
	Reflect.deleteProperty(document, 'execCommand');
});

describe('CopyButton', () => {
	it('copies its value, as it is now, and tells the product', async () => {
		const write = clipboard();
		const oncopy = vi.fn();
		const state = setup({ oncopy });
		await press();
		expect(write.mock.calls).toEqual([['hola@example.com']]);
		expect(oncopy.mock.calls).toEqual([['hola@example.com']]);
		state.value = 'otro@example.com';
		flushSync();
		await press();
		expect(write).toHaveBeenLastCalledWith('otro@example.com');
	});

	it('is a tonal button of Telar with its icon and its name, and takes the other hierarchies, the small size and the attributes of a button', () => {
		setup();
		expect(button().className).toBe('t-btn t-btn--tonal');
		expect(button().type).toBe('button');
		expect(button().getAttribute('aria-label')).toBe('Copiar');
		expect(button().textContent).toContain('Copiar');
		expect(button().querySelector('svg.t-ico.t-ico--20')).not.toBeNull();
		unmount(mounted!);
		setup({ variant: 'secondary', small: true, id: 'copy' });
		expect(button().className).toBe('t-btn t-btn--secondary t-btn--small');
		expect(button().id).toBe('copy');
	});

	it('says that it copied for 2 s, to the eye and to a screen reader, and then goes back by itself', async () => {
		setup();
		const status = said();
		expect(status.textContent).toBe('');
		expect(button().contains(status), 'what is inside a button is only its name').toBe(false);
		expect(shown()).toEqual(['Copiar']);
		const [copy, check] = icons();
		expect([copy, check]).toEqual([true, false]);
		await press();
		expect(shown()).toEqual(['Copiado']);
		expect(icons().slice(0, 2)).toEqual([false, true]);
		expect(said(), 'it was there before it had something to say').toBe(status);
		expect(status.textContent).toBe('Copiado');
		expect(button().getAttribute('aria-label'), 'its name does not change, so it is heard once').toBe('Copiar');
		await pass(1999);
		expect(shown()).toEqual(['Copiado']);
		await pass(1);
		expect(shown()).toEqual(['Copiar']);
		expect(icons().slice(0, 2)).toEqual([true, false]);
		expect(status.textContent).toBe('');
	});

	it('says it with the words of the product', async () => {
		setup({ label: 'Copy', copiedLabel: 'Copied' });
		await press();
		expect(shown()).toEqual(['Copied']);
		expect(said().textContent).toBe('Copied');
	});

	it('copies again and starts the 2 s again when it is pressed before they end', async () => {
		const write = clipboard();
		setup();
		await press();
		await pass(1500);
		await press();
		expect(write).toHaveBeenCalledTimes(2);
		await pass(1999);
		expect(shown()).toEqual(['Copiado']);
		await pass(1);
		expect(shown()).toEqual(['Copiar']);
	});

	it('leaves no clock behind when it goes away, also while it was copying', async () => {
		setup();
		await press();
		unmount(mounted!);
		expect(vi.getTimerCount()).toBe(0);
		let done = () => {};
		clipboard(() => new Promise((resolve) => (done = resolve)));
		setup();
		await press();
		unmount(mounted!);
		mounted = undefined;
		done();
		await pass(0);
		expect(vi.getTimerCount()).toBe(0);
	});

	it('says that it could not copy for 2 s, to the eye and to a screen reader, and tells the product', async () => {
		clipboard(async () => {
			throw new Error('denied');
		});
		Reflect.set(document, 'execCommand', () => false);
		const [oncopy, oncopyerror] = [vi.fn(), vi.fn()];
		setup({ oncopy, oncopyerror });
		await press();
		expect(shown()).toEqual(['No se copió']);
		expect(icons()).toEqual([false, false, true]);
		expect(said().textContent).toBe('No se copió');
		expect(oncopyerror.mock.calls).toEqual([['hola@example.com']]);
		expect(oncopy).not.toHaveBeenCalled();
		await pass(2000);
		expect(shown()).toEqual(['Copiar']);
		expect(icons()).toEqual([true, false, false]);
		expect(said().textContent).toBe('');
	});

	it('tells the product of each copy, also when the button is gone before the answer or another press came after', async () => {
		const answers: (() => void)[] = [];
		clipboard(() => new Promise((resolve) => answers.push(resolve)));
		const oncopy = vi.fn();
		const state = setup({ oncopy });
		await press();
		state.value = 'otro@example.com';
		flushSync();
		await press();
		answers[1]();
		await pass(0);
		expect(oncopy.mock.calls).toEqual([['otro@example.com']]);
		await pass(1500);
		answers[0]();
		await pass(500);
		expect(oncopy.mock.calls).toEqual([['otro@example.com'], ['hola@example.com']]);
		expect(shown(), 'the older answer does not start the 2 s again').toEqual(['Copiar']);
		await press();
		unmount(mounted!);
		mounted = undefined;
		answers[2]();
		await pass(0);
		expect(oncopy).toHaveBeenCalledTimes(3);
		expect(vi.getTimerCount()).toBe(0);
	});

	it('tells the product that it could not copy, also when the button is gone before the answer', async () => {
		Reflect.set(document, 'execCommand', () => false);
		let refuse = () => {};
		clipboard(() => new Promise((_, reject) => (refuse = () => reject(new Error('denied')))));
		const oncopyerror = vi.fn();
		setup({ oncopyerror });
		await press();
		unmount(mounted!);
		mounted = undefined;
		refuse();
		await pass(0);
		expect(oncopyerror.mock.calls).toEqual([['hola@example.com']]);
	});

	it('is heard each time it copies, also when it said the same less than 2 s ago', async () => {
		setup();
		const heard: string[] = [];
		const watcher = new MutationObserver(() => heard.push(said().textContent!));
		watcher.observe(said(), { childList: true, characterData: true, subtree: true });
		await press();
		await pass(800);
		await press();
		await pass(800);
		watcher.disconnect();
		expect(heard).toEqual(['Copiado', '', 'Copiado']);
		expect(shown()).toEqual(['Copiado']);
		await pass(1200);
		expect(said().textContent).toBe('');
	});

	it('says it with the words of the product, and what the last press got when one follows another', async () => {
		Reflect.set(document, 'execCommand', () => false);
		let refuse = () => {};
		clipboard(() => new Promise((_, reject) => (refuse = () => reject(new Error('denied')))));
		setup({ errorLabel: 'Not copied' });
		await press();
		const first = refuse;
		clipboard();
		await press();
		first();
		await pass(0);
		expect(shown(), 'the older one arrives late').toEqual(['Copiado']);
		clipboard(async () => {
			throw new Error('denied');
		});
		await press();
		expect(shown()).toEqual(['Not copied']);
	});

	it('copies nothing when it has no text, so what the person had in the clipboard stays, and says so', async () => {
		const write = clipboard();
		const old = vi.fn(() => true);
		Reflect.set(document, 'execCommand', old);
		const oncopyerror = vi.fn();
		setup({ value: '', oncopyerror });
		await press();
		expect(write).not.toHaveBeenCalled();
		expect(old).not.toHaveBeenCalled();
		expect(shown()).toEqual(['No se copió']);
		expect(oncopyerror.mock.calls).toEqual([['']]);
	});

	it('has only its icon when asked to, with its name for a screen reader, in the hierarchies of an icon button', async () => {
		setup({ iconOnly: true, label: 'Copiar correo' });
		expect(button().className).toBe('t-iconbtn t-iconbtn--plain');
		expect(button().type).toBe('button');
		expect(button().textContent!.trim()).toBe('');
		expect(button().getAttribute('aria-label')).toBe('Copiar correo');
		await press();
		expect(icons()).toEqual([false, true, false]);
		expect(said().textContent).toBe('Copiado');
		for (const [variant, classes] of [['tonal', 't-iconbtn'], ['secondary', 't-iconbtn t-iconbtn--secondary'], ['primary', 't-iconbtn t-iconbtn--primary'], ['text', 't-iconbtn t-iconbtn--plain']]) {
			unmount(mounted!);
			setup({ iconOnly: true, variant });
			expect(button().className, variant).toBe(classes);
		}
		unmount(mounted!);
		setup({ iconOnly: true, small: true });
		expect(button().className).toBe('t-iconbtn t-iconbtn--plain t-iconbtn--small');
	});

	it('shows the cross for 2 s when it has only its icon and could not copy, and a screen reader hears it', async () => {
		setup({ iconOnly: true, value: '' });
		await press();
		expect(icons()).toEqual([false, false, true]);
		expect(said().textContent).toBe('No se copió');
		await pass(1999);
		expect(icons()).toEqual([false, false, true]);
		expect(said().textContent).toBe('No se copió');
		await pass(1);
		expect(icons()).toEqual([true, false, false]);
	});
});
