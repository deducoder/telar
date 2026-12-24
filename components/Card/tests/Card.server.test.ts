import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Card from '../Card.svelte';

describe('Card rendered on the server', () => {
	it('is a link in the HTML of the server, so it opens its detail without JavaScript', () => {
		const body = render(Card, { props: { title: 'Mural del centro', href: '/murales/centro' } }).body;
		expect(body.match(/<a\s[^>]*>.*?<\/a>/g)).toEqual(['<a href="/murales/centro">Mural del centro</a>']);
	});
});
