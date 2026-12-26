// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Dialog from '../Dialog.svelte';

const html = (props: Record<string, unknown> = {}) =>
	render(Dialog, { props: { id: 'confirm', title: 'Delete it?', message: 'It is gone for good.', confirmLabel: 'Delete', cancelLabel: 'Cancel', destructive: true, ...props } }).body;
const tag = (body: string, having: string) => body.match(/<[a-z][^>]*>/g)!.find((one) => one.includes(having)) ?? '';

describe('Dialog rendered on the server', () => {
	it('with formaction is a popover of its id, whose answer sends its form there without checking the fields', () => {
		const body = html({ formaction: '/1/delete' });
		const box = tag(body, 'popover="');
		for (const part of ['id="confirm"', 'class="t-dialog"', 'role="alertdialog"']) expect(box).toContain(part);
		expect(box).not.toContain('inert');
		const cancel = tag(body, 'popovertargetaction="hide"');
		for (const part of ['type="button"', 'popovertarget="confirm"', 'autofocus']) expect(cancel).toContain(part);
		const answer = tag(body, 't-btn--destructive');
		for (const part of ['type="submit"', 'formaction="/1/delete"', 'formmethod="post"', 'formnovalidate']) expect(answer).toContain(part);
		expect(answer).not.toContain('autofocus');
	});

	it('gives the first focus to the answer that is not destructive, or to the question when that one is alone', () => {
		expect(tag(html({ formaction: '/1/publish', destructive: false, formmethod: 'get' }), 't-btn--primary')).toMatch(/formmethod="get".*autofocus/);
		expect(tag(html({ formaction: '/1/delete', cancelLabel: undefined }), '-ptitle" tabindex')).toContain('autofocus');
	});

	it('without formaction draws nothing while it is closed', () => {
		expect(html()).not.toMatch(/<[a-z]/);
	});
});
