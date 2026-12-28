// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import CodeBlock from '../CodeBlock.svelte';

const SVELTE = '<script>\n  let on = $state(false);\n</script>\n\n<Switch bind:checked={on} />';
const HTML = '<input type="checkbox" role="switch" class="t-switch" />';
let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(CodeBlock, { target: document.body, props: { svelte: SVELTE, html: HTML, file: 'Avisos.svelte', kind: 'Componente Switch', label: 'Código de Avisos', copyLabel: 'Copiar código', copiedLabel: 'Copiado', ...props } });
	flushSync();
}

const block = () => document.querySelector('.t-codeblock') as HTMLElement;
const tabs = () => [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const copyButton = () => document.querySelector('.t-codeblock-head button[aria-label="Copiar código"]') as HTMLButtonElement;
const copied = () => document.querySelector('.t-codeblock-copied');
const shownCode = () => [...document.querySelectorAll('.ln')].map((line) => line.textContent!.replace(/^\d+/, '')).join('\n');
const icon = () => copyButton().querySelector('path')!.getAttribute('d');

function clipboard(impl: (text: string) => Promise<void> = async () => {}) {
	const writeText = vi.fn(impl);
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	return writeText;
}

async function copy() {
	copyButton().click();
	await vi.advanceTimersByTimeAsync(0);
	flushSync();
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

describe('CodeBlock', () => {
	it('draws the head with the Svelte and HTML tabs, the file, the kind and the copy button, and the code with its line numbers', () => {
		setup();
		expect(block().querySelector('.t-codeblock-tabs')!.getAttribute('role')).toBe('tablist');
		expect(tabs().map((tab) => tab.textContent)).toEqual(['Svelte', 'HTML']);
		expect(block().querySelector('.t-codeblock-file')!.textContent).toBe('Avisos.svelte');
		expect(block().querySelector('.t-codeblock-kind')!.textContent).toBe('Componente Switch');
		expect(copyButton().classList.contains('t-iconbtn--plain')).toBe(true);
		const lines = [...document.querySelectorAll('.ln')];
		expect(lines.map((line) => line.querySelector('i')!.textContent)).toEqual(['1', '2', '3', '4', '5']);
		expect(lines.every((line) => line.querySelector('i')!.getAttribute('aria-hidden') === 'true')).toBe(true);
		expect(shownCode()).toBe(SVELTE);
	});

	it('paints the code with the syntax classes', () => {
		setup();
		expect(document.querySelector('.ln:nth-child(1) .t-sx-t')!.textContent).toBe('script');
		expect(document.querySelector('.ln:nth-child(1) .t-sx-p')!.textContent).toBe('<');
		expect([...document.querySelectorAll('.t-sx-kw')].map((one) => one.textContent)).toContain('let');
		expect([...document.querySelectorAll('.t-sx-kw')].map((one) => one.textContent)).toContain('$state');
	});

	it('has the tabs only when the two versions exist, and then shows the one that exists', () => {
		setup({ html: undefined });
		expect(document.querySelector('[role="tablist"]')).toBeNull();
		expect(shownCode()).toBe(SVELTE);
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ svelte: undefined });
		expect(document.querySelector('[role="tablist"]')).toBeNull();
		expect(shownCode()).toBe(HTML);
	});

	it('shows the code of the tab that is chosen and marks it selected', () => {
		setup();
		expect(tabs().map((tab) => tab.getAttribute('aria-selected'))).toEqual(['true', 'false']);
		tabs()[1].click();
		flushSync();
		expect(tabs().map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'true']);
		expect(shownCode()).toBe(HTML);
		expect(document.querySelector('[role="tabpanel"]')!.getAttribute('aria-labelledby')).toBe(tabs()[1].id);
	});

	it('moves between the tabs with the arrow keys, Home and End, and only the chosen tab is in the tab order', async () => {
		setup();
		expect(tabs().map((tab) => tab.tabIndex)).toEqual([0, -1]);
		tabs()[0].focus();
		tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		await tick();
		expect(document.activeElement).toBe(tabs()[1]);
		expect(tabs()[1].getAttribute('aria-selected')).toBe('true');
		tabs()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
		await tick();
		expect(document.activeElement).toBe(tabs()[0]);
		tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
		await tick();
		expect(tabs()[1].getAttribute('aria-selected')).toBe('true');
		tabs()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
		await tick();
		expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
	});

	it('makes the code reachable from the keyboard so it can slide sideways, with the name the product gives', () => {
		setup();
		const pre = document.querySelector('pre')!;
		expect(pre.tabIndex).toBe(0);
		expect(pre.getAttribute('aria-label')).toBe('Código de Avisos');
	});

	it('is compact when asked to', () => {
		setup();
		expect(block().classList.contains('t-codeblock--compact')).toBe(false);
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ compact: true });
		expect(block().classList.contains('t-codeblock--compact')).toBe(true);
	});

	it('copies the code of the chosen tab: the text, with no line numbers', async () => {
		const write = clipboard();
		setup();
		await copy();
		expect(write).toHaveBeenLastCalledWith(SVELTE);
		tabs()[1].click();
		flushSync();
		await copy();
		expect(write).toHaveBeenLastCalledWith(HTML);
	});

	it('turns the icon into a check and shows "Copiado" as a status for 2 s, then goes back by itself', async () => {
		setup();
		const before = icon();
		expect(copied()).toBeNull();
		await copy();
		expect(copied()!.textContent).toBe('Copiado');
		expect(copied()!.getAttribute('role')).toBe('status');
		expect(icon()).not.toBe(before);
		expect(copyButton().getAttribute('aria-label')).toBe('Copiar código');
		await vi.advanceTimersByTimeAsync(1999);
		expect(copied()).not.toBeNull();
		await vi.advanceTimersByTimeAsync(1);
		flushSync();
		expect(copied()).toBeNull();
		expect(icon()).toBe(before);
	});

	it('starts the 2 s again when it is copied again before they end', async () => {
		setup();
		await copy();
		await vi.advanceTimersByTimeAsync(1500);
		await copy();
		await vi.advanceTimersByTimeAsync(1500);
		expect(copied()).not.toBeNull();
		await vi.advanceTimersByTimeAsync(500);
		flushSync();
		expect(copied()).toBeNull();
	});

	it('tells the product what was copied, and when it could not be', async () => {
		const oncopy = vi.fn();
		const oncopyerror = vi.fn();
		setup({ oncopy, oncopyerror });
		await copy();
		expect(oncopy).toHaveBeenCalledWith(SVELTE, 'svelte');
		clipboard(async () => {
			throw new Error('denied');
		});
		Reflect.set(document, 'execCommand', () => false);
		await vi.advanceTimersByTimeAsync(2000);
		flushSync();
		await copy();
		expect(oncopyerror).toHaveBeenCalledWith(SVELTE, 'svelte');
		expect(copied()).toBeNull();
	});

	it('copies with the old command when the page has no clipboard (an address that is not secure)', async () => {
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
		let selected = '';
		Reflect.set(document, 'execCommand', (command: string) => {
			selected = (document.activeElement as HTMLTextAreaElement).value;
			return command === 'copy';
		});
		setup();
		await copy();
		expect(selected).toBe(SVELTE);
		expect(copied()).not.toBeNull();
		expect(document.querySelector('textarea')).toBeNull();
	});

	it('brings no text of its own: the names of the copy button and of its state are the product\'s', async () => {
		setup({ copyLabel: 'Copy code', copiedLabel: 'Copied' });
		const button = document.querySelector('.t-codeblock-head button[aria-label="Copy code"]') as HTMLButtonElement;
		button.click();
		await vi.advanceTimersByTimeAsync(0);
		flushSync();
		expect(copied()!.textContent).toBe('Copied');
	});
});

describe('CodeBlock where the page already copies', () => {
	it('has no button of its own without `copyLabel`, and keeps its file and its tabs', () => {
		setup({ copyLabel: undefined, copiedLabel: undefined });
		expect(document.querySelectorAll('.t-codeblock-head button:not([role="tab"])')).toHaveLength(0);
		expect(tabs()).toHaveLength(2);
		expect(document.querySelector('.t-codeblock-file')!.textContent).toBe('Avisos.svelte');
	});
});
