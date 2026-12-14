// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import OnThisPage from '../OnThisPage.svelte';

const sections = [
	{ id: 'uno', title: 'Uno' },
	{ id: 'uno-a', title: 'Uno A', sub: true },
	{ id: 'dos', title: 'Dos' }
];

describe('OnThisPage as pills rendered on the server', () => {
	// Without script nothing says which section is on screen: marking the first one would name a section that is not the one in sight
	it('marks no pill, and each pill is a link that takes the page to its section', () => {
		const { body } = render(OnThisPage, { props: { sections, label: 'En esta página', closeLabel: 'Cerrar', pills: true } });
		expect(body).toMatch(/<nav[^>]*class="t-pills--scroll t-pills--follow"[^>]*aria-label="En esta página"/);
		expect([...body.matchAll(/<a[^>]*href="([^"]*)"/g)].map((match) => match[1])).toEqual(['#uno', '#dos']);
		expect(body).not.toContain('aria-current');
		expect(body).not.toContain('is-on');
	});
});
