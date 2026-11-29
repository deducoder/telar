// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { mount, unmount, flushSync, createRawSnippet } from 'svelte';
import Theme from '../Theme.svelte';

let cmp: ReturnType<typeof mount> | undefined;
let dark = false;
let queries: EventTarget[] = [];

beforeEach(() => {
	dark = false;
	queries = [];
	localStorage.clear();
	window.matchMedia = ((q: string) => {
		const mql = new EventTarget();
		Object.defineProperty(mql, 'matches', { get: () => q.includes('dark') && dark });
		Object.defineProperty(mql, 'media', { value: q });
		queries.push(mql);
		return mql;
	}) as never;
});
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

const children = createRawSnippet(() => ({ render: () => '<p>content</p>' }));

function render(props: Record<string, unknown> = {}) {
	const state = $state({ choice: undefined as string | undefined });
	cmp = mount(Theme, {
		target: document.body,
		props: {
			storageKey: 'theme',
			children,
			...props,
			get choice() {
				return state.choice;
			},
			set choice(v: string | undefined) {
				state.choice = v;
			}
		} as never
	});
	flushSync();
	return state;
}

const root = () => document.querySelector<HTMLElement>('.telar')!;

describe('Theme', () => {
	it('is the .telar root and renders what the product puts inside', () => {
		render();
		expect(root().querySelector('p')!.textContent).toBe('content');
	});

	it('puts no data-theme when there is no choice, whatever the system says: inheritance and the system decide', () => {
		render();
		expect(root().hasAttribute('data-theme')).toBe(false);
		unmount(cmp!);
		document.body.innerHTML = '';
		dark = true;
		render();
		expect(root().hasAttribute('data-theme')).toBe(false);
	});

	it('does not add data-theme when the system changes while no choice was made', () => {
		render();
		dark = true;
		queries.forEach((q) => q.dispatchEvent(new Event('change')));
		flushSync();
		expect(root().hasAttribute('data-theme')).toBe(false);
	});

	it('keeps the choice of the person on the device and reads it on the next open', () => {
		const s = render();
		s.choice = 'dark';
		flushSync();
		expect(root().getAttribute('data-theme')).toBe('dark');
		expect(localStorage.getItem('theme')).toBe('dark');
		unmount(cmp!);
		document.body.innerHTML = '';
		dark = false;
		const s2 = render();
		expect(s2.choice).toBe('dark');
		expect(root().getAttribute('data-theme')).toBe('dark');
	});

	it('a saved choice wins over the system', () => {
		localStorage.setItem('theme', 'light');
		dark = true;
		render();
		expect(root().getAttribute('data-theme')).toBe('light');
	});

	it('ignores a saved value that is not light or dark: it is no choice', () => {
		localStorage.setItem('theme', 'purple');
		dark = true;
		const s = render();
		expect(s.choice).toBeUndefined();
		expect(root().hasAttribute('data-theme')).toBe(false);
	});

	it('forgetting the choice leaves the mode to inheritance and clears the saved value', () => {
		localStorage.setItem('theme', 'dark');
		const s = render();
		s.choice = undefined;
		flushSync();
		expect(localStorage.getItem('theme')).toBeNull();
		expect(root().hasAttribute('data-theme')).toBe(false);
	});

	it('works when the storage is not available', () => {
		const original = Object.getOwnPropertyDescriptor(window, 'localStorage')!;
		Object.defineProperty(window, 'localStorage', {
			configurable: true,
			get() {
				throw new Error('blocked');
			}
		});
		try {
			const s = render();
			s.choice = 'dark';
			flushSync();
			expect(root().getAttribute('data-theme')).toBe('dark');
		} finally {
			Object.defineProperty(window, 'localStorage', original);
		}
	});

	it('passes the accent and the other attributes to the root', () => {
		render({ 'data-accent': 'jade', 'data-type': 'outfit' });
		expect(root().getAttribute('data-accent')).toBe('jade');
		expect(root().getAttribute('data-type')).toBe('outfit');
	});
});
