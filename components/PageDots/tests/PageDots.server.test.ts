// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import PageDots from '../PageDots.svelte';

describe('PageDots rendered on the server', () => {
	// Without script the dots mark the first card, and the row still slides
	it('marks the first dot as the current one', () => {
		const { body } = render(PageDots, { props: { count: 3, position: (n: number, total: number) => `${n} de ${total}` } });
		expect([...body.matchAll(/<span aria-current="(true|false)"/g)].map((found) => found[1])).toEqual(['true', 'false', 'false']);
	});
});
