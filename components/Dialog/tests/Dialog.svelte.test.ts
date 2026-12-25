// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Dialog from '../Dialog.svelte';
import Layer from '../../Layer/Layer.svelte';
import Sheet from '../../Sheet/Sheet.svelte';
import SidePanel from '../../SidePanel/SidePanel.svelte';
import SheetDelete from '../../SheetDelete/SheetDelete.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import { createRawSnippet } from 'svelte';

let mounted: Record<string, unknown>[] = [];

function show(props: Record<string, unknown> = {}) {
	const onconfirm = vi.fn();
	const oncancel = vi.fn();
	mounted.push(
		mount(Dialog, {
			target: document.body,
			props: {
				open: true,
				title: 'Delete this item?',
				message: 'This cannot be undone.',
				confirmLabel: 'Delete',
				cancelLabel: 'Cancel',
				onconfirm,
				oncancel,
				...props
			}
		})
	);
	flushSync();
	return { onconfirm, oncancel };
}

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
});

const buttons = () => Array.from(document.querySelectorAll<HTMLButtonElement>('.t-dialog button'));

describe('Dialog message', () => {
	it('shows a string message in its paragraph', () => {
		show({ message: 'Plain text.' });
		const message = document.querySelector('.t-dialog p')!;
		expect(message.textContent).toBe('Plain text.');
		expect(message.id.endsWith('-message')).toBe(true);
	});

	it('shows a snippet message in the place of the message, still described by it', () => {
		const content = createRawSnippet(() => ({ render: () => '<p class="rich">Pays <b>$10</b> today.</p>' }));
		show({ message: content });
		const dialog = document.querySelector('[role="alertdialog"]')!;
		const holder = document.getElementById(dialog.getAttribute('aria-describedby')!)!;
		expect(holder.querySelector('.rich b')!.textContent).toBe('$10');
		expect(holder.nextElementSibling!.classList.contains('t-decide')).toBe(true);
		expect(holder.previousElementSibling!.tagName).toBe('H4');
	});
});

describe('Dialog', () => {
	it('is an alertdialog that shows the texts the product passes', () => {
		show();
		const dialog = document.querySelector('[role="alertdialog"]') as HTMLElement;
		expect(dialog.classList.contains('t-dialog')).toBe(true);
		expect(dialog.querySelector('h4')?.textContent).toBe('Delete this item?');
		expect(dialog.querySelector('p')?.textContent).toBe('This cannot be undone.');
		// The decision pair: the other answer first, the one that confirms last
		expect([...dialog.querySelectorAll('.t-decide > button')].map((b) => b.textContent)).toEqual(['Cancel', 'Delete']);
		expect(dialog.getAttribute('aria-labelledby')).toBe(dialog.querySelector('h4')?.id);
		expect(dialog.getAttribute('aria-describedby')).toBe(dialog.querySelector('p')?.id);
	});

	it('starts the focus on Cancel when the confirmation is destructive', async () => {
		show({ destructive: true });
		await tick();
		expect(document.activeElement?.textContent).toBe('Cancel');
		expect(buttons()[1].classList.contains('t-btn--destructive')).toBe(true);
		expect(buttons()[0].classList.contains('t-btn--secondary')).toBe(true);
	});

	it('starts the focus on the action when it is not destructive', async () => {
		show();
		await tick();
		expect(document.activeElement?.textContent).toBe('Delete');
		expect(buttons()[1].classList.contains('t-btn--primary')).toBe(true);
	});

	it('confirms with the action and cancels with Cancel', () => {
		const { onconfirm, oncancel } = show();
		buttons()[1].click();
		expect(onconfirm).toHaveBeenCalledTimes(1);
		expect(oncancel).not.toHaveBeenCalled();
		buttons()[0].click();
		expect(oncancel).toHaveBeenCalledTimes(1);
	});

	it('treats the veil and Escape as Cancel', () => {
		const { onconfirm, oncancel } = show();
		(document.querySelector('.t-veil') as HTMLElement).click();
		expect(oncancel).toHaveBeenCalledTimes(1);
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		expect(oncancel).toHaveBeenCalledTimes(2);
		expect(onconfirm).not.toHaveBeenCalled();
	});

	it('goes above an open sheet and leaves it open when it closes', async () => {
		const onsheet = vi.fn();
		const body = createRawSnippet(() => ({ render: () => '<button>In sheet</button>' }));
		mounted.push(mount(Layer, { target: document.body, props: { open: true, onclose: onsheet, label: 'Sheet', children: body } }));
		flushSync();
		show();
		await tick();
		const sheet = document.querySelector('[role="dialog"]') as HTMLElement;
		const dialog = document.querySelector('[role="alertdialog"]') as HTMLElement;
		expect(dialog.style.zIndex).toBe('');
		expect(sheet.style.zIndex).toBe('');
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		expect(onsheet).not.toHaveBeenCalled();
	});

	it('has one answer without a cancel label, with the focus on it, and still cancels with the veil and Escape', async () => {
		const { onconfirm, oncancel } = show({ cancelLabel: undefined, confirmLabel: 'Got it' });
		await tick();
		expect(buttons().map((b) => b.textContent)).toEqual(['Got it']);
		expect(document.activeElement?.textContent).toBe('Got it');
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		expect(oncancel).toHaveBeenCalledTimes(1);
		expect(onconfirm).not.toHaveBeenCalled();
	});

	it('never starts the focus on a destructive answer, also when it is the only one', async () => {
		show({ cancelLabel: undefined, destructive: true });
		await tick();
		expect(buttons().map((b) => b.textContent)).toEqual(['Delete']);
		expect(document.activeElement).not.toBe(buttons()[0]);
		expect(document.activeElement?.tagName).toBe('H4');
	});

	it('renders nothing while closed', () => {
		show({ open: false });
		expect(document.querySelector('.t-dialog')).toBeNull();
	});
});

describe('Dialog with its zones', () => {
	const part = (id: string) => createRawSnippet(() => ({ render: () => `<i id="${id}">${id}</i>` }));

	function zones(props: Record<string, unknown>) {
		mounted.push(mount(Dialog, { target: document.body, props: { open: true, label: 'Edit the item', children: part('content'), ...props } as never }));
		flushSync();
		return document.querySelector<HTMLElement>('.t-dialog')!;
	}

	it('draws its head, its content and its foot in that order, each with only what the product put', () => {
		const dialog = zones({ header: part('head'), footer: part('foot') });
		expect([...dialog.children].map((zone) => [zone.className, zone.innerHTML.replace(/<!--.*?-->/g, '')])).toEqual([
			['t-dialog-head', '<i id="head">head</i>'],
			['t-dialog-body', '<i id="content">content</i>'],
			['t-dialog-foot', '<i id="foot">foot</i>']
		]);
	});

	it('is no question: it has no answers of its own', () => {
		zones({});
		expect(document.querySelector('[role="alertdialog"], [popover], .t-decide, form')).toBeNull();
		expect(buttons()).toEqual([]);
	});

	it('draws no head without `header` and no foot without `footer`', () => {
		expect([...zones({}).children].map((zone) => zone.className)).toEqual(['t-dialog-body']);
	});
});

describe('the question form of Dialog, which leaves in v0.16.0', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	beforeEach(() => {
		forgetDeprecations();
		warn.mockClear();
	});
	afterEach(() => {
		mode.development = true;
		vi.unstubAllGlobals();
	});
	const content = createRawSnippet(() => ({ render: () => '<p>Content</p>' }));
	const draw = (piece: unknown, props: Record<string, unknown>) => {
		mounted.push(mount(piece as typeof Dialog, { target: document.body, props: props as never }));
		flushSync();
	};
	const said = () => warn.mock.calls.map(([text]) => text as string).filter((text) => text.startsWith('Dialog'));

	it('works and says once, in development, that it leaves and that the three zones take its place', () => {
		const { onconfirm } = show();
		show();
		expect(warn.mock.calls).toEqual([['Dialog: `message` is deprecated, use `header`, `children` and `footer`; it is removed in v0.16.0.']]);
		buttons()[1].click();
		expect(onconfirm).toHaveBeenCalledTimes(1);
	});

	it('says nothing in production', () => {
		mode.development = false;
		show();
		expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
		expect(warn).not.toHaveBeenCalled();
	});

	it('says nothing with zones', () => {
		draw(Dialog, { open: true, label: 'Edit', children: content });
		expect(warn).not.toHaveBeenCalled();
	});

	it.each([
		['Sheet', Sheet, { open: true, title: 'Sheet', closeLabel: 'Close', dirty: true, children: content }],
		['SidePanel', SidePanel, { title: 'Detail', label: 'Detail', optionsLabel: 'Options', viewLabel: 'View', closeLabel: 'Close', children: content, confirmation: { title: 'Reject?', message: 'Sure?', confirmLabel: 'Reject', cancelLabel: 'Back' } }],
		['SheetDelete', SheetDelete, { label: 'Delete', confirm: { title: 'Delete?', message: 'Gone.', confirmLabel: 'Delete' }, onconfirm: () => {} }]
	])('says nothing to a product whose %s asks', async (name, piece, props) => {
		vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('min-width'), media: query, addEventListener: () => {}, removeEventListener: () => {} }));
		draw(piece, props);
		if (name === 'Sheet') document.querySelector<HTMLElement>('.t-sheet-head button')!.click();
		if (name === 'SheetDelete') document.querySelector<HTMLElement>('.t-sheet-delete button')!.click();
		flushSync();
		await tick();
		expect(document.querySelector('.t-dialog[role="alertdialog"]')).not.toBeNull();
		expect(said()).toEqual([]);
		// A question the product writes beside it still says it
		show();
		expect(said()).toHaveLength(1);
	});
});
