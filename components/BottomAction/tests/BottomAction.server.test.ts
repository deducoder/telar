// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import BottomAction from '../BottomAction.svelte';

describe('BottomAction rendered on the server', () => {
	it('draws a link that leads to its destination without JavaScript', () => {
		const body = render(BottomAction, { props: { label: 'Ver selección', href: '/seleccion' } }).body;
		expect(body).toMatch(/<div class="t-actionbar">(<!--[^>]*-->)*<a[^>]*href="\/seleccion"/);
		expect(body).toContain('Ver selección');
	});
});
