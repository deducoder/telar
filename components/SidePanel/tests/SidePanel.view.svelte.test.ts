// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import SidePanel from '../SidePanel.svelte';

const body = createRawSnippet(() => ({ render: () => '<p class="content">Body</p>' }));
const actions = createRawSnippet(() => ({ render: () => '<span><button class="t-btn">Reject</button><button class="t-btn t-btn--primary">Accept</button></span>' }));

let mounted: Record<string, unknown>[] = [];

/** `desktop` is 1024 or more, `tablet` 600 or more, a phone is neither. */
function viewport(kind: 'desktop' | 'tablet' | 'phone') {
	const matches = (query: string) => (query.includes('min-width: 1024px') ? kind === 'desktop' : query.includes('min-width: 600px') ? kind !== 'phone' : false);
	window.matchMedia = ((query: string) => ({ matches: matches(query), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
}

function show(props: Record<string, unknown> = {}) {
	const calls = { onview: vi.fn(), onclose: vi.fn() };
	mounted.push(
		mount(SidePanel, {
			target: document.body,
			props: {
				title: 'Request 9QW2',
				time: '10:43',
				label: 'Detail',
				optionsLabel: 'Options',
				viewLabel: 'View in dialog',
				panelLabel: 'View in panel',
				closeLabel: 'Close',
				viewKey: 'view',
				children: body,
				actions,
				...calls,
				...props
			}
		})
	);
	flushSync();
	return calls;
}

const click = (label: string) => {
	document.querySelector(`[aria-label="${label}"]`)!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
	flushSync();
};

beforeEach(() => {
	localStorage.clear();
	viewport('desktop');
});

afterEach(() => {
	for (const instance of mounted.splice(0)) unmount(instance);
	document.body.innerHTML = '';
});

describe('SidePanel view mode', () => {
	it('becomes the view dialog of 560 with its veil when open_in_full is tapped, with the same content', () => {
		const calls = show();
		click('View in dialog');
		expect(document.querySelector('aside.t-sidepanel')).toBeNull();
		const dialog = document.querySelector('.t-dialog.t-dialog--view')!;
		expect(dialog.getAttribute('role')).toBe('dialog');
		expect(document.querySelector('.t-veil')).not.toBeNull();
		expect(dialog.querySelector('h2')?.textContent).toBe('Request 9QW2');
		expect(dialog.querySelector('.t-sidepanel-body .content')?.textContent).toBe('Body');
		expect(dialog.querySelector('.t-sidepanel-acts')?.textContent).toContain('Accept');
		expect(calls.onview).toHaveBeenCalledWith('dialog');
	});

	it('returns to the panel when close_fullscreen is tapped', () => {
		const calls = show();
		click('View in dialog');
		click('View in panel');
		flushSync();
		expect(document.querySelector('aside.t-sidepanel')).not.toBeNull();
		expect(calls.onview).toHaveBeenLastCalledWith('panel');
	});

	it('opens the next detail in the mode that was chosen', () => {
		show();
		click('View in dialog');
		unmount(mounted.pop()!);
		document.body.innerHTML = '';
		show();
		expect(document.querySelector('.t-dialog--view')).not.toBeNull();
		expect(document.querySelector('aside.t-sidepanel')).toBeNull();
	});

	it('closes the dialog with its close button, telling the product', () => {
		const calls = show({ view: 'dialog' });
		click('Close');
		expect(calls.onclose).toHaveBeenCalledTimes(1);
	});

	it('does not collapse the side navigation while the detail is a dialog', async () => {
		const { desk } = await import('../../shared/desktop-state.svelte');
		show({ view: 'dialog' });
		expect(desk.panels).toBe(0);
	});
});

describe('SidePanel on a tablet and a phone', () => {
	it('on a tablet shows the sheet with the view button, and the button opens the dialog', () => {
		viewport('tablet');
		show();
		expect(document.querySelector('.t-sheet')).not.toBeNull();
		click('View in dialog');
		expect(document.querySelector('.t-dialog--view')).not.toBeNull();
	});

	it('on a phone only the sheet exists and it has no view button', () => {
		viewport('phone');
		show();
		expect(document.querySelector('.t-sheet')).not.toBeNull();
		expect(document.querySelector('[aria-label="View in dialog"]')).toBeNull();
	});

	it('on a phone ignores a view of dialog that was kept', () => {
		viewport('phone');
		localStorage.setItem('view', 'dialog');
		show();
		expect(document.querySelector('.t-sheet')).not.toBeNull();
		expect(document.querySelector('.t-dialog--view')).toBeNull();
	});
});
