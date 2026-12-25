// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import Dialog from '../Dialog.svelte';
import Layer from '../../Layer/Layer.svelte';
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

describe('Dialog with children', () => {
	const part = (id: string) => createRawSnippet(() => ({ render: () => `<i id="${id}">${id}</i>` }));

	it('draws its head, its content and its foot in that order, each with what the product put', () => {
		show({ header: part('head'), children: part('content'), footer: part('foot') });
		const dialog = document.querySelector('[role="dialog"]')!;
		expect([...dialog.querySelectorAll('i')].map((one) => [one.id, one.closest('[class^="t-dialog-"]')!.className])).toEqual([
			['head', 't-dialog-head'],
			['content', 't-dialog-body'],
			['foot', 't-dialog-foot']
		]);
	});

	it('is no question: it has neither its message nor its answers', () => {
		show({ children: part('content'), formaction: '/save' });
		expect(document.querySelector('[role="alertdialog"], [popover], .t-decide')).toBeNull();
		expect(document.querySelector('.t-dialog')!.textContent).not.toContain('This cannot be undone.');
	});

	it('draws no foot without `footer`, and no close without `closeLabel`', () => {
		show({ children: part('content') });
		expect(document.querySelector('.t-dialog-foot')).toBeNull();
		expect(buttons()).toEqual([]);
	});

	it('gives its head and its foot how to close it, as its close does', () => {
		const onclose = vi.fn();
		const { oncancel } = show({
			children: part('content'),
			closeLabel: 'Close',
			onclose,
			footer: createRawSnippet((given: () => { close: () => void }) => ({ render: () => '<button>Leave</button>', setup: (node: Element) => node.addEventListener('click', () => given().close()) }))
		});
		expect(buttons().map((one) => one.getAttribute('aria-label') ?? one.textContent)).toEqual(['Close', 'Leave']);
		buttons()[1].click();
		expect(onclose).toHaveBeenCalledTimes(1);
		expect(oncancel).not.toHaveBeenCalled();
	});

	it('says in development that it has nothing to show', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		show({ message: undefined, confirmLabel: undefined });
		expect(warn).toHaveBeenCalledWith(expect.stringContaining('`children`'));
		warn.mockRestore();
	});
});
