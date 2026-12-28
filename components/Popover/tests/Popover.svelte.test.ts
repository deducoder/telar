// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Own from './Own.test.svelte';

let app: Record<string, unknown> | undefined;
afterEach(() => {
	if (app) unmount(app);
	app = undefined;
	document.body.innerHTML = '';
});
const drawn = (props = {}) => {
	app = mount(Own, { target: document.body, props });
	flushSync();
	return document.querySelector('button')!;
};

describe('the button of a Popover', () => {
	it('is named by its text, and says that it opens a box and whether it is open', () => {
		const button = drawn();
		expect(button.hasAttribute('aria-label')).toBe(false);
		expect([button.getAttribute('aria-haspopup'), button.getAttribute('aria-expanded')]).toEqual(['dialog', 'false']);
		expect(document.getElementById(button.getAttribute('aria-controls')!)!.getAttribute('role')).toBe('dialog');
		button.click();
		flushSync();
		expect(button.getAttribute('aria-expanded')).toBe('true');
	});

	it('takes the name of the box when it only has an icon', () => {
		expect(drawn({ icon: true }).getAttribute('aria-label')).toBe('Filtros');
	});
});
