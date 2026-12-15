import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import OverviewCard from '../OverviewCard.svelte';

describe('OverviewCard rendered on the server', () => {
	it('draws its settings as a link to their page, so they open without JavaScript', () => {
		const body = render(OverviewCard, { props: { title: 'Proyecto uno', settingsLabel: 'Ajustes de Proyecto uno', settingsHref: '/proyectos/uno/ajustes' } }).body;
		const link = body.match(/<a\s[^>]*>/)![0];
		expect(link).toContain('href="/proyectos/uno/ajustes"');
		expect(link).toContain('aria-label="Ajustes de Proyecto uno"');
		expect(link).toContain('class="t-iconbtn t-iconbtn--plain"');
		expect(body).not.toContain('<button');
	});

	it('draws the button of today with only `onsettings`, and nothing with neither', () => {
		expect(render(OverviewCard, { props: { title: 'Proyecto uno', onsettings: () => {} } }).body).toMatch(/<button class="t-iconbtn t-iconbtn--plain" type="button" aria-label="Ajustes">/);
		const none = render(OverviewCard, { props: { title: 'Proyecto uno' } }).body;
		expect(none).not.toContain('t-iconbtn');
	});
});
