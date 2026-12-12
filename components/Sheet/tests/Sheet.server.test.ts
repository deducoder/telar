// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import Sheet from '../Sheet.svelte';

const children = createRawSnippet(() => ({ render: () => '<p>content</p>' }));
const check = (props: Record<string, unknown>) => {
	const { body } = render(Sheet, { props: { open: true, title: 'Details', closeLabel: 'Close', doneLabel: 'Save', formaction: '/save', formmethod: 'post', children, ...props } });
	return body.match(/<button[^>]*type="submit"[^>]*>/)![0];
};

describe('Sheet rendered on the server', () => {
	it('draws a disabled check as enabled, since without script nothing could enable it, and its form still sends', () => {
		const drawn = check({ doneDisabled: true });
		expect(drawn).toContain('t-iconbtn--primary');
		expect(drawn).not.toContain('aria-disabled');
		expect(drawn).not.toContain('is-disabled');
		expect(drawn).not.toMatch(/\sdisabled/);
		expect(drawn).toBe(check({}));
	});

	it('sends a POST as multipart, so a photo of its body travels with the other fields; a GET stays as it is', () => {
		const form = (formmethod: string) => {
			const { body } = render(Sheet, { props: { open: true, title: 'Details', closeLabel: 'Close', doneLabel: 'Save', formaction: '/save', formmethod, children } });
			return body.match(/<form[^>]*>/)![0];
		};
		expect(form('post')).toContain('enctype="multipart/form-data"');
		expect(form('POST')).toContain('enctype="multipart/form-data"');
		expect(form('get')).not.toContain('enctype');
	});
});
