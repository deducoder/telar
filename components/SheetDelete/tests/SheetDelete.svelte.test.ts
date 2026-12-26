// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import SheetDelete from '../SheetDelete.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';

let mounted: Record<string, unknown>[] = [];

function show(props: Record<string, unknown> = {}) {
	const onconfirm = vi.fn();
	mounted.push(
		mount(SheetDelete, {
			target: document.body,
			props: { label: 'Delete section', confirm: { title: 'Delete Section one?', message: 'It is gone for good.', confirmLabel: 'Delete' }, onconfirm, ...props }
		})
	);
	flushSync();
	return { onconfirm };
}

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
});

const action = () => document.querySelector<HTMLButtonElement>('.t-sheet-delete > button')!;
const dialog = () => document.querySelector<HTMLElement>('.t-dialog[role="alertdialog"]:not([popover])');
const tap = (button: HTMLElement) => {
	button.click();
	flushSync();
};

describe('SheetDelete', () => {
	it('is a danger text action at full width, in the block that goes last in a sheet', () => {
		show();
		expect(action().className).toBe('t-btn t-btn--text t-btn--danger t-btn--block');
		expect(action().textContent).toBe('Delete section');
		expect(action().type).toBe('button');
		expect(dialog()).toBeNull();
	});

	it('opens the confirmation with its title, its message, Cancel and the answer that deletes, in the decision pair', () => {
		show();
		tap(action());
		expect(dialog()!.querySelector('h4')!.textContent).toBe('Delete Section one?');
		expect(dialog()!.querySelector('p')!.textContent).toBe('It is gone for good.');
		expect([...dialog()!.querySelectorAll('.t-decide > button')].map((b) => [b.textContent, b.className])).toEqual([
			['Cancelar', 't-btn t-btn--secondary'],
			['Delete', 't-btn t-btn--destructive']
		]);
	});

	it('takes the cancel label of the product', () => {
		show({ confirm: { title: 'Delete?', message: 'Gone.', confirmLabel: 'Delete', cancelLabel: 'Keep' } });
		tap(action());
		expect(dialog()!.querySelector('.t-decide > button')!.textContent).toBe('Keep');
	});

	it('closes with Cancel and deletes nothing', () => {
		const { onconfirm } = show();
		tap(action());
		tap(dialog()!.querySelector<HTMLElement>('.t-decide > .t-btn--secondary')!);
		expect(dialog()).toBeNull();
		expect(onconfirm).not.toHaveBeenCalled();
	});

	it('deletes when the person confirms', () => {
		const { onconfirm } = show();
		tap(action());
		tap(dialog()!.querySelector<HTMLElement>('.t-decide > .t-btn--destructive')!);
		expect(onconfirm).toHaveBeenCalledTimes(1);
		expect(dialog()).toBeNull();
	});

	it('does not answer when it cannot be used, and says why under it', () => {
		show({ disabled: true, disabledReason: 'It has 3 items. Move them to delete it.' });
		expect(action().disabled).toBe(true);
		const why = document.getElementById(action().getAttribute('aria-describedby')!)!;
		expect([why.className, why.textContent, action().nextElementSibling]).toEqual(['t-help', 'It has 3 items. Move them to delete it.', why]);
		tap(action());
		expect(dialog()).toBeNull();
	});

	it('has no confirmation for a page without script when it has no formaction', () => {
		show();
		expect(action().hasAttribute('popovertarget')).toBe(false);
		expect(document.querySelector('[popover]')).toBeNull();
	});
});

describe('SheetDelete with a name for screen readers', () => {
	it('shows only its action and gives screen readers the name that says what it deletes', () => {
		show({ label: 'Delete', name: 'Delete section' });
		expect(action().textContent).toBe('Delete');
		expect(action().getAttribute('aria-label')).toBe('Delete section');
	});

	it('has no name of its own without it, so screen readers hear its text', () => {
		show();
		expect(action().hasAttribute('aria-label')).toBe(false);
	});
});

describe('SheetDelete, deprecated', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		forgetDeprecations();
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		warn.mockRestore();
		mode.development = true;
	});

	it('warns once in development that it is removed in v0.16.0 and what to use, and works the same', () => {
		show();
		const { onconfirm } = show();
		expect(warn.mock.calls).toEqual([['SheetDelete: `SheetDelete` is deprecated, use `Sheet`, `Button` and `Dialog`; it is removed in v0.16.0.']]);
		tap(document.querySelectorAll<HTMLButtonElement>('.t-sheet-delete > button')[1]);
		tap(dialog()!.querySelector<HTMLElement>('.t-decide > .t-btn--destructive')!);
		expect(onconfirm).toHaveBeenCalledTimes(1);
	});

	it('does not warn in production', () => {
		mode.development = false;
		show();
		expect(action().textContent).toBe('Delete section');
		expect(warn).not.toHaveBeenCalled();
	});
});
