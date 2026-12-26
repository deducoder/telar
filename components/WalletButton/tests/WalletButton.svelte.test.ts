// @vitest-environment jsdom
import { afterEach, describe, expect, it, beforeEach, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import WalletButton from '../WalletButton.svelte';

const images = {
	es: { light: '/es-light.svg', dark: '/es-dark.svg' },
	en: { light: '/en-light.svg', dark: '/en-dark.svg' }
};

let mounted: Record<string, unknown> | undefined;
let host: HTMLElement;

function setup(props: Record<string, unknown> = {}, theme = 'light') {
	host = document.createElement('div');
	host.className = 'telar';
	host.dataset.theme = theme;
	document.body.append(host);
	mounted = mount(WalletButton, {
		target: host,
		props: { href: 'https://pay.google.com/save/x', label: 'Agregar a Google Wallet', images, language: 'es', ...props }
	});
	flushSync();
}

const img = () => host.querySelector('.t-wallet img') as HTMLImageElement | null;
const link = () => host.querySelector('.t-wallet > a') as HTMLAnchorElement | null;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('WalletButton', () => {
	it('is a link inside .t-wallet whose accessible name is the text of the button', () => {
		setup();
		expect(link()?.getAttribute('href')).toBe('https://pay.google.com/save/x');
		expect(img()?.getAttribute('alt')).toBe('Agregar a Google Wallet');
		expect(host.querySelector('button')).toBeNull();
		expect(host.querySelector('.t-btn')).toBeNull();
	});

	it('picks the image of the active theme and language', () => {
		setup();
		expect(img()?.getAttribute('src')).toBe('/es-light.svg');
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ language: 'en' }, 'dark');
		expect(img()?.getAttribute('src')).toBe('/en-dark.svg');
	});

	it('follows the theme when it changes', async () => {
		setup();
		host.dataset.theme = 'dark';
		await tick();
		await new Promise((r) => setTimeout(r));
		flushSync();
		expect(img()?.getAttribute('src')).toBe('/es-dark.svg');
	});

	it('falls back to the first language the product passed', () => {
		setup({ language: 'fr' });
		expect(img()?.getAttribute('src')).toBe('/es-light.svg');
	});

	it('paints nothing and leaves no gap when the function is off', () => {
		setup({ enabled: false });
		expect(host.innerHTML.replace(/<!---->|<!--.*?-->/g, '')).toBe('');
	});
});

describe('WalletButton, deprecated', () => {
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
		expect(warn.mock.calls).toEqual([['WalletButton: `WalletButton` is deprecated; it is removed in v0.16.0.']]);
		expect(link()?.getAttribute('href')).toBe('https://pay.google.com/save/x');
	});

	it('does not warn in production', () => {
		mode.development = false;
		setup();
		expect(warn).not.toHaveBeenCalled();
	});
});
