// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import AddButton from '../AddButton.svelte';

describe('AddButton rendered on the server', () => {
	it('draws a link that leads to add without JavaScript', () => {
		const body = render(AddButton, { props: { label: 'Agregar elemento', href: '/elementos/nuevo' } }).body;
		expect(body).toMatch(/<div class="t-add">(<!--[^>]*-->)*<a[^>]*href="\/elementos\/nuevo"/);
		expect(body).toContain('Agregar elemento');
	});
});
