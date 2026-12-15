// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import LinkSelector from '../LinkSelector.svelte';

const links = [
	{ href: '/summary', label: 'Summary' },
	{ href: '/activity', label: 'Activity' }
];

describe('LinkSelector rendered on the server', () => {
	// Without script the page that opens is drawn by the server, and telar.css paints its marked link and the indicator in place
	it('draws the link of the page as marked and the indicator already on it', () => {
		const { body } = render(LinkSelector, { props: { label: 'Sections', links, current: 1 } });
		expect(body).toMatch(/<a[^>]*href="\/activity"[^>]*aria-current="page"/);
		expect(body).not.toMatch(/<a[^>]*href="\/summary"[^>]*aria-current/);
		expect(body).toContain('t-seg-ind');
		expect(body).toMatch(/--shown:\s*1/);
	});

	// Without script nothing replaces the step: each link is still a link to its page, and it says so to the router of the product
	it('keeps each link to its page when it replaces the step of the history', () => {
		const { body } = render(LinkSelector, { props: { label: 'Sections', links, current: 1, replace: true } });
		expect(body).toMatch(/<a[^>]*href="\/summary"[^>]*data-sveltekit-replacestate/);
		expect(body).toMatch(/<a[^>]*href="\/activity"[^>]*data-sveltekit-replacestate/);
	});

	it('does not ask the router to replace the step without that option', () => {
		const { body } = render(LinkSelector, { props: { label: 'Sections', links, current: 1 } });
		expect(body).not.toContain('data-sveltekit-replacestate');
	});
});
