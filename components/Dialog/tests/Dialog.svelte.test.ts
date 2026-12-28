// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import Dialog from '../Dialog.svelte';
import Layer from '../../Layer/Layer.svelte';

let mounted: Record<string, unknown>[] = [];
const part = (id: string) => createRawSnippet(() => ({ render: () => `<i id="${id}">${id}</i>` }));

function show(props: Record<string, unknown> = {}) {
	mounted.push(mount(Dialog, { target: document.body, props: { open: true, label: 'Edit the item', children: part('content'), ...props } as never }));
	flushSync();
	return document.querySelector<HTMLElement>('.t-dialog')!;
}

afterEach(() => {
	for (const m of mounted.reverse()) unmount(m);
	mounted = [];
	document.body.innerHTML = '';
});

describe('Dialog', () => {
	it('draws its head, its content and its foot in that order, each with only what the product put', () => {
		const dialog = show({ header: part('head'), footer: part('foot') });
		expect([...dialog.children].map((zone) => [zone.className, zone.innerHTML.replace(/<!--.*?-->/g, '')])).toEqual([
			['t-dialog-head', '<i id="head">head</i>'],
			['t-dialog-body', '<i id="content">content</i>'],
			['t-dialog-foot', '<i id="foot">foot</i>']
		]);
	});

	it('has no answers, no form and no popover of its own, also when it asks', () => {
		show();
		show({ role: 'alertdialog' });
		expect(document.querySelectorAll('.t-dialog')).toHaveLength(2);
		expect(document.querySelector('button, [popover], .t-decide, form')).toBeNull();
	});

	it('draws no head without `header` and no foot without `footer`', () => {
		expect([...show().children].map((zone) => zone.className)).toEqual(['t-dialog-body']);
	});

	it('goes above an open sheet and leaves it open when it closes', async () => {
		const onsheet = vi.fn();
		mounted.push(mount(Layer, { target: document.body, props: { open: true, onclose: onsheet, label: 'Sheet', children: part('in-sheet') } }));
		flushSync();
		show({ role: 'alertdialog' });
		await tick();
		const sheet = document.querySelector('[role="dialog"]') as HTMLElement;
		const dialog = document.querySelector('[role="alertdialog"]') as HTMLElement;
		expect(dialog.style.zIndex).toBe('');
		expect(sheet.style.zIndex).toBe('');
		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		expect(onsheet).not.toHaveBeenCalled();
	});

	it('renders nothing while closed', () => {
		expect(show({ open: false })).toBeNull();
	});
});
