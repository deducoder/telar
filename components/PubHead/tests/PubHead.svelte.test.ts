// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi, beforeEach } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import PubHead from '../PubHead.svelte';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown> = {}) {
	mounted = mount(PubHead, { target: document.body, props: { langLabel: 'Idioma', historyLabel: 'Historial', ...props } as never });
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

const head = () => document.querySelector('.t-pubhead') as HTMLElement;

describe('PubHead', () => {
	it('is a .t-pubhead with the language at the left as a loose icon button, and no bar', () => {
		show();
		expect(head()).not.toBeNull();
		const lang = head().firstElementChild as HTMLElement;
		expect(lang.classList.contains('t-iconbtn')).toBe(true);
		expect(lang.getAttribute('aria-label')).toBe('Idioma');
		expect(lang.querySelector('svg')).not.toBeNull();
		expect(head().tagName).toBe('DIV');
	});

	it('shows no history button when there is no history', () => {
		show();
		expect(head().children).toHaveLength(1);
		expect(document.querySelector('[aria-label="Historial"]')).toBeNull();
	});

	it('shows the history button at the right when there is history', () => {
		show({ historyHref: '/historial' });
		expect(head().children).toHaveLength(2);
		const history = head().lastElementChild as HTMLAnchorElement;
		expect(history.classList.contains('t-iconbtn')).toBe(true);
		expect(history.getAttribute('aria-label')).toBe('Historial');
		expect(history.getAttribute('href')).toBe('/historial');
	});

	it('uses buttons that call the product when it gives handlers instead of links', () => {
		const onlang = vi.fn();
		const onhistory = vi.fn();
		show({ onlang, onhistory });
		const [lang, history] = Array.from(head().children) as HTMLButtonElement[];
		expect(lang.tagName).toBe('BUTTON');
		lang.click();
		history.click();
		expect(onlang).toHaveBeenCalledTimes(1);
		expect(onhistory).toHaveBeenCalledTimes(1);
	});

	it('makes the language a link when it has langHref', () => {
		show({ langHref: '?lang' });
		expect((head().firstElementChild as HTMLAnchorElement).getAttribute('href')).toBe('?lang');
	});
});

describe('PubHead, deprecated', () => {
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
		show();
		unmount(mounted!);
		document.body.innerHTML = '';
		show();
		expect(warn.mock.calls).toEqual([['PubHead: `PubHead` is deprecated; it is removed in v0.16.0.']]);
		expect(head().firstElementChild!.getAttribute('aria-label')).toBe('Idioma');
	});

	it('does not warn in production', () => {
		mode.development = false;
		show();
		expect(warn).not.toHaveBeenCalled();
	});
});
