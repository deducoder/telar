// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import SidePanel from '../SidePanel.svelte';

const body = createRawSnippet(() => ({ render: () => '<p class="content">Body</p>' }));

let mounted: Record<string, unknown>[] = [];

function viewport(kind: 'desktop' | 'tablet' | 'phone') {
	const matches = (query: string) => (query.includes('min-width: 1024px') ? kind === 'desktop' : query.includes('min-width: 600px') ? kind !== 'phone' : false);
	window.matchMedia = ((query: string) => ({ matches: matches(query), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
}

function show(props: Record<string, unknown> = {}) {
	const calls = { onconfirm: vi.fn(), oncancel: vi.fn() };
	const confirmation = { title: 'Reject request 9QW2?', message: 'We tell whoever sent it.', confirmLabel: 'Reject', cancelLabel: 'Back', destructive: true, ...calls };
	const instance = mount(SidePanel, {
		target: document.body,
		props: { title: 'Request 9QW2', label: 'Detail', optionsLabel: 'Options', viewLabel: 'View in dialog', panelLabel: 'View in panel', closeLabel: 'Close', children: body, confirmation, ...props }
	});
	mounted.push(instance);
	flushSync();
	return { calls, instance };
}

beforeEach(() => viewport('desktop'));
afterEach(() => {
	for (const instance of mounted.splice(0)) unmount(instance);
	document.body.innerHTML = '';
});

describe('SidePanel one dialog at a time', () => {
	it('shows no confirmation unless the product asks for one', () => {
		show({ confirmation: undefined });
		expect(document.querySelector('[role="alertdialog"]')).toBeNull();
	});

	it('puts the confirmation on top of a panel, which stays', () => {
		show();
		const dialog = document.querySelector('.t-dialog[role="alertdialog"]')!;
		expect(dialog.querySelector('h4')?.textContent).toBe('Reject request 9QW2?');
		expect(document.querySelector('aside.t-sidepanel')).not.toBeNull();
	});

	it('puts the confirmation on top of a sheet, which stays', () => {
		viewport('phone');
		show();
		expect(document.querySelector('.t-dialog[role="alertdialog"]')).not.toBeNull();
		expect(document.querySelector('.t-sheet')).not.toBeNull();
	});

	it('replaces the view dialog under the same veil: one dialog and one veil', () => {
		show({ view: 'dialog' });
		const dialogs = document.querySelectorAll('.t-dialog');
		expect(dialogs.length).toBe(1);
		expect(dialogs[0].getAttribute('role')).toBe('alertdialog');
		expect(dialogs[0].classList.contains('t-dialog--view')).toBe(false);
		expect(document.querySelectorAll('.t-veil').length).toBe(1);
		expect(dialogs[0].querySelector('h4')?.textContent).toBe('Reject request 9QW2?');
	});

	it('answers in the view dialog with the decision pair, as every dialog: Back first and the one that confirms last', () => {
		show({ view: 'dialog' });
		const answers = [...document.querySelectorAll('.t-dialog[role="alertdialog"] > .t-decide > button')];
		expect(answers.map((b) => [b.textContent, [...b.classList].filter((name) => name.startsWith('t-btn--'))])).toEqual([
			['Back', ['t-btn--secondary']],
			['Reject', ['t-btn--destructive']]
		]);
	});

	it('tells the product when Back is tapped, so it can drop the confirmation', () => {
		const { calls } = show({ view: 'dialog' });
		const back = Array.from(document.querySelectorAll('.t-dialog button')).find((b) => b.textContent === 'Back')!;
		back.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		flushSync();
		expect(calls.oncancel).toHaveBeenCalledTimes(1);
	});

	it('keeps the content of the view dialog mounted but out of sight while the confirmation is there', () => {
		show({ view: 'dialog' });
		const content = document.querySelector('.content') as HTMLElement;
		expect(content).not.toBeNull();
		expect(content.closest('[hidden], [style*="display: none"]')).not.toBeNull();
	});

	it('calls what the product gave when the person confirms', () => {
		const { calls } = show({ view: 'dialog' });
		const reject = Array.from(document.querySelectorAll('.t-dialog button')).find((b) => b.textContent === 'Reject')!;
		reject.dispatchEvent(new MouseEvent('click', { bubbles: true }));
		flushSync();
		expect(calls.onconfirm).toHaveBeenCalledTimes(1);
	});
});
