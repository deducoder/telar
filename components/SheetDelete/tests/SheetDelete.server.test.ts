// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import SheetDelete from '../SheetDelete.svelte';

const html = (props: Record<string, unknown> = {}) =>
	render(SheetDelete, { props: { label: 'Delete section', confirm: { title: 'Delete Section one?', message: 'It is gone for good.', confirmLabel: 'Delete' }, formaction: '/sections/1/delete', ...props } }).body;

describe('SheetDelete rendered on the server', () => {
	it('opens its confirmation as a popover, whose answer sends the form of the sheet to formaction without checking its fields', () => {
		const body = html();
		const id = body.match(/popovertarget="([^"]+)"/)![1];
		expect(body).toMatch(new RegExp(`<div[^>]*popover[^>]*id="${id}"|<div[^>]*id="${id}"[^>]*popover`));
		expect(body).toMatch(/class="t-dialog"[^>]*role="alertdialog"|role="alertdialog"[^>]*class="t-dialog"/);
		expect(body).toMatch(new RegExp(`popovertarget="${id}"[^>]*popovertargetaction="hide"[^>]*>Cancelar<`));
		const answer = body.match(/<button[^>]*t-btn--destructive[^>]*>/)![0];
		expect(answer).toContain('type="submit"');
		expect(answer).toContain('formaction="/sections/1/delete"');
		expect(answer).toContain('formmethod="post"');
		expect(answer).toContain('formnovalidate');
	});

	it('does not open anything when it cannot be used', () => {
		expect(html({ disabled: true, disabledReason: 'Why' })).toMatch(/<button[^>]*t-btn--danger[^>]*disabled/);
	});
});
