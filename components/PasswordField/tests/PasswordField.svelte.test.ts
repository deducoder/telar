// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import PasswordField from '../PasswordField.svelte';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	const state = $state({ value: 'secret', submitted: false, ...props });
	cmp = mount(PasswordField, {
		target: document.body,
		props: {
			showLabel: 'Show password',
			hideLabel: 'Hide password',
			...props,
			get value() {
				return state.value as string;
			},
			set value(v: string) {
				state.value = v;
			},
			get submitted() {
				return state.submitted as boolean;
			}
		} as never
	});
	return state;
}

const input = () => document.querySelector<HTMLInputElement>('input')!;
const button = () => document.querySelector<HTMLButtonElement>('button')!;
const help = () => document.querySelector<HTMLElement>('.t-help--error');

describe('PasswordField', () => {
	it('starts hidden with the show label', () => {
		render();
		expect(document.querySelector('.t-affix.t-affix--end')).toBeTruthy();
		expect(input().type).toBe('password');
		expect(input().classList.contains('t-input')).toBe(true);
		expect(button().className).toBe('t-fieldbtn');
		expect(button().getAttribute('aria-label')).toBe('Show password');
		expect(button().getAttribute('aria-pressed')).toBe('false');
	});

	it('toggles the text, the icon, the label and aria-pressed', () => {
		render();
		const hiddenIcon = button().innerHTML;
		button().click();
		flushSync();
		expect(input().type).toBe('text');
		expect(button().getAttribute('aria-label')).toBe('Hide password');
		expect(button().getAttribute('aria-pressed')).toBe('true');
		expect(button().innerHTML).not.toBe(hiddenIcon);
		button().click();
		flushSync();
		expect(input().type).toBe('password');
		expect(button().getAttribute('aria-pressed')).toBe('false');
	});

	it('leaves the focus on the button and the cursor of the field where it was', () => {
		render();
		input().focus();
		input().setSelectionRange(2, 4);
		button().focus();
		button().click();
		flushSync();
		expect(document.activeElement).toBe(button());
		expect(input().selectionStart).toBe(2);
		expect(input().selectionEnd).toBe(4);
	});

	it('does not show the error while the first typing goes on', () => {
		render({ error: 'Too short' });
		expect(input().classList.contains('is-error')).toBe(false);
		input().focus();
		expect(help()).toBeNull();
		expect(input().getAttribute('aria-invalid')).toBeNull();
	});

	it('shows the error after leaving the field, linked with aria-describedby', () => {
		render({ error: 'Too short' });
		input().focus();
		input().blur();
		flushSync();
		expect(help()!.textContent).toContain('Too short');
		expect(input().getAttribute('aria-invalid')).toBe('true');
		expect(input().getAttribute('aria-describedby')).toBe(help()!.id);
		expect(input().classList.contains('is-error')).toBe(true);
	});

	it('shows the error when the product submits', () => {
		const s = render({ error: 'Too short' });
		expect(help()).toBeNull();
		s.submitted = true;
		flushSync();
		expect(help()!.textContent).toContain('Too short');
	});

	it('lets the product choose the autocomplete and the name', () => {
		render({ autocomplete: 'new-password', name: 'pw' });
		expect(input().getAttribute('autocomplete')).toBe('new-password');
		expect(input().name).toBe('pw');
	});
});
