// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import SearchShortcut from '../SearchShortcut.svelte';

let cmp: ReturnType<typeof mount> | undefined;
let listeners: ((event: Event) => void)[] = [];
let mouse = true;

/** What the screen has to point with: a mouse or a trackpad (`hover: hover` and `pointer: fine`), or only fingers. */
function pointer(has: boolean) {
	mouse = has;
	window.matchMedia = ((query: string) => ({
		get matches() {
			return mouse;
		},
		media: query,
		addEventListener: (_: string, listener: (event: Event) => void) => listeners.push(listener),
		removeEventListener: (_: string, listener: (event: Event) => void) => (listeners = listeners.filter((one) => one !== listener))
	})) as unknown as typeof window.matchMedia;
}

/** Mounts the shortcut on a system: `platform` is what the browser says it is and `userAgentData` what a browser with client hints says. */
function open(platform: string, userAgentData?: { platform: string }, mouse = true) {
	Object.defineProperty(navigator, 'platform', { configurable: true, value: platform });
	Object.defineProperty(navigator, 'userAgentData', { configurable: true, value: userAgentData });
	pointer(mouse);
	cmp = mount(SearchShortcut, { target: document.body });
	flushSync();
	return document.body.querySelector('kbd');
}

afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

describe('SearchShortcut says the keys of the system', () => {
	it.each(['MacIntel', 'iPhone', 'iPad'])('says ⌘K on %s, a system of Apple', (platform) => {
		expect(open(platform)!.textContent).toBe('⌘K');
	});

	it.each(['Win32', 'Linux x86_64', 'Linux armv8l'])('says Ctrl K on %s', (platform) => {
		expect(open(platform)!.textContent).toBe('Ctrl K');
	});

	it('trusts the client hints of a browser that gives them over its old platform', () => {
		expect(open('', { platform: 'Windows' })!.textContent).toBe('Ctrl K');
		document.body.innerHTML = '';
		expect(open('Win32', { platform: 'macOS' })!.textContent).toBe('⌘K');
	});
});

describe('SearchShortcut on a touch screen', () => {
	it('says nothing where there is no mouse or trackpad, and says it again when one is plugged in', () => {
		expect(open('iPhone', undefined, false)).toBeNull();
		mouse = true;
		for (const listener of listeners) listener(new Event('change'));
		flushSync();
		expect(document.body.querySelector('kbd')!.textContent).toBe('⌘K');
		mouse = false;
		for (const listener of listeners) listener(new Event('change'));
		flushSync();
		expect(document.body.querySelector('kbd')).toBeNull();
	});
});
