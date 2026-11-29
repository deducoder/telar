// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const source = readFileSync(join(process.cwd(), 'components', 'shared', 'theme-boot.js'), 'utf8');

/** Runs the script as the browser does: a script element of the head that carries its storage key. */
function boot(key: string | null = 'theme'): void {
	const script = document.createElement('script');
	if (key !== null) script.setAttribute('data-storage-key', key);
	Object.defineProperty(document, 'currentScript', { value: script, configurable: true });
	try {
		new Function(source)();
	} finally {
		delete (document as { currentScript?: unknown }).currentScript;
	}
}

beforeEach(() => {
	localStorage.clear();
	document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
	localStorage.clear();
});

describe('theme boot script', () => {
	it('sets data-theme="light" on html when the saved choice is light', () => {
		localStorage.setItem('theme', 'light');
		boot();
		expect(document.documentElement.getAttribute('data-theme')).toBe('light');
	});

	it('sets data-theme="dark" on html when the saved choice is dark', () => {
		localStorage.setItem('theme', 'dark');
		boot();
		expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
	});

	it('sets nothing when the saved value is neither light nor dark', () => {
		localStorage.setItem('theme', 'sepia');
		boot();
		expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
	});

	it('sets nothing when there is no saved value', () => {
		boot();
		expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
	});

	it('reads the key from its data-storage-key and no other', () => {
		localStorage.setItem('theme', 'dark');
		localStorage.setItem('mode', 'light');
		boot('mode');
		expect(document.documentElement.getAttribute('data-theme')).toBe('light');
	});

	it('sets nothing when it has no data-storage-key', () => {
		localStorage.setItem('theme', 'dark');
		boot(null);
		expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
	});

	it('does not throw when localStorage is not available', () => {
		const original = Object.getOwnPropertyDescriptor(window, 'localStorage')!;
		Object.defineProperty(window, 'localStorage', {
			configurable: true,
			get() {
				throw new DOMException('denied', 'SecurityError');
			}
		});
		try {
			expect(() => boot()).not.toThrow();
			expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
		} finally {
			Object.defineProperty(window, 'localStorage', original);
		}
	});
});
