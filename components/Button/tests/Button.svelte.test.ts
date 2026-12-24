// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Button from '../Button.svelte';

let mounted: Record<string, unknown> | undefined;
const label = createRawSnippet(() => ({ render: () => '<span>Guardar</span>' }));

function setup(props: Record<string, unknown> = {}) {
	const state = $state<Record<string, unknown>>({ children: label, busyLabel: 'Guardando', ...props });
	mounted = mount(Button, { target: document.body, props: state });
	flushSync();
	return state;
}

const button = () => document.querySelector('button') as HTMLButtonElement;
const wait = (ms: number) => {
	vi.advanceTimersByTime(ms);
	flushSync();
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
});

describe('Button', () => {
	it('is a native button with the t-btn classes of its variant', () => {
		setup();
		expect(button().type).toBe('button');
		expect(button().className).toBe('t-btn t-btn--primary');
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ variant: 'secondary', block: true, small: true });
		expect(button().classList.contains('t-btn--secondary')).toBe(true);
		expect(button().classList.contains('t-btn--block')).toBe(true);
		expect(button().classList.contains('t-btn--small')).toBe(true);
	});

	it('is only its button, with nothing around it nor under it', () => {
		setup({ block: true, busyLabel: undefined });
		expect(document.body.innerHTML.replace(/<!--.*?-->/g, '')).toBe('<button type="button" class="t-btn t-btn--primary t-btn--block"><span>Guardar</span></button>');
	});

	it('can be tonal, in the class and in the type the package publishes', () => {
		setup({ variant: 'tonal' });
		expect(button().className).toBe('t-btn t-btn--tonal');
		const published = readFileSync(join(process.cwd(), 'dist/svelte/Button/Button.svelte.d.ts'), 'utf8');
		expect(published).toMatch(/variant\?: [^;]*'tonal'/);
	});

	it('can be a text button of danger, in the class and in the type the package publishes', () => {
		setup({ variant: 'text', danger: true, block: true });
		expect(button().className).toBe('t-btn t-btn--text t-btn--danger t-btn--block');
		expect(button().hasAttribute('danger')).toBe(false);
		const published = readFileSync(join(process.cwd(), 'dist/svelte/Button/Button.svelte.d.ts'), 'utf8');
		expect(published).toMatch(/\bdanger\?: boolean;/);
	});

	it('is of danger only as a text button: the filled one is destructive', () => {
		setup({ variant: 'secondary', danger: true });
		expect(button().className).toBe('t-btn t-btn--secondary');
	});

	it('runs onclick when it is not busy', () => {
		const onclick = vi.fn();
		setup({ onclick });
		button().click();
		expect(onclick).toHaveBeenCalledOnce();
	});
});

describe('Button busy', () => {
	it('shows nothing before 300 ms, and the spin with the gerund after', () => {
		setup({ busy: true });
		wait(299);
		expect(button().classList.contains('is-busy')).toBe(false);
		expect(button().querySelector('.t-spin')).toBeNull();
		wait(1);
		expect(button().classList.contains('is-busy')).toBe(true);
		const spin = button().querySelector('.t-spin') as HTMLElement;
		expect(spin.getAttribute('aria-hidden')).toBe('true');
		expect(button().firstElementChild).toBe(spin);
		expect(button().textContent).toBe('Guardando');
	});

	it('is disabled for assistive technology from the first instant and busy after 300 ms, never `disabled`', () => {
		setup({ busy: true });
		expect(button().getAttribute('aria-disabled')).toBe('true');
		expect(button().hasAttribute('aria-busy')).toBe(false);
		wait(300);
		expect(button().getAttribute('aria-busy')).toBe('true');
		expect(button().getAttribute('aria-disabled')).toBe('true');
		expect(button().hasAttribute('disabled')).toBe(false);
		button().focus();
		expect(document.activeElement).toBe(button());
	});

	it('ignores taps while busy, even before the 300 ms', () => {
		const onclick = vi.fn();
		setup({ busy: true, onclick });
		button().click();
		wait(300);
		button().click();
		expect(onclick).not.toHaveBeenCalled();
	});

	it('keeps the normal label with the spin when the product sends no gerund', () => {
		setup({ busy: true, busyLabel: undefined });
		wait(300);
		expect(button().querySelector('.t-spin')).not.toBeNull();
		expect(button().textContent).toBe('Guardar');
	});

	it('never shows the busy state when the wait ends before 300 ms', () => {
		const state = setup({ busy: true });
		wait(200);
		state.busy = false;
		flushSync();
		wait(500);
		expect(button().classList.contains('is-busy')).toBe(false);
		expect(button().querySelector('.t-spin')).toBeNull();
		expect(button().textContent).toBe('Guardar');
	});

	it('goes back to its verb when the wait ends, error included', () => {
		const state = setup({ busy: true });
		wait(300);
		state.busy = false;
		flushSync();
		expect(button().classList.contains('is-busy')).toBe(false);
		expect(button().hasAttribute('aria-busy')).toBe(false);
		expect(button().hasAttribute('aria-disabled')).toBe(false);
		expect(button().textContent).toBe('Guardar');
	});
});

describe('Button disabled', () => {
	const why = () => document.querySelector('.t-help');

	it('does not answer and is disabled for assistive technology, as the package says in its types', () => {
		const onclick = vi.fn();
		setup({ disabled: true, onclick });
		button().click();
		expect(onclick).not.toHaveBeenCalled();
		expect(button().disabled).toBe(true);
		const published = readFileSync(join(process.cwd(), 'dist/svelte/Button/Button.svelte.d.ts'), 'utf8');
		expect(published).toMatch(/\bdisabled\?: boolean;/);
	});

	it('says why under it at full width, and a screen reader hears it with the button', () => {
		const state = setup({ block: true, disabled: true, disabledReason: 'Tiene 3 elementos.', 'aria-describedby': 'other' });
		expect(why()!.textContent).toBe('Tiene 3 elementos.');
		expect(button().nextElementSibling).toBe(why());
		expect(button().parentElement!.className).toBe('t-btn-reason');
		expect(button().getAttribute('aria-describedby')).toBe(`other ${why()!.id}`);
		expect(button().hasAttribute('disabledreason')).toBe(false);
		state.disabled = false;
		flushSync();
		expect(why()).toBeNull();
		expect(button().getAttribute('aria-describedby')).toBe('other');
		expect(document.querySelector('.t-btn-reason')).toBeNull();
	});

	it('leaves out the reason of one that is not at full width, and warns of it while developing', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		try {
			setup({ disabled: true, disabledReason: 'Tiene 3 elementos.' });
			expect(why()).toBeNull();
			expect(button().hasAttribute('aria-describedby')).toBe(false);
			expect(warn.mock.calls).toEqual([['Button: `disabledReason` needs `block`; the reason of a button that is not at full width is not shown.']]);
		} finally {
			warn.mockRestore();
		}
	});
});
