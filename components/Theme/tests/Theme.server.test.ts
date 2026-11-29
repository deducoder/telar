// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import Theme from '../Theme.svelte';

const children = createRawSnippet(() => ({ render: () => '<p>content</p>' }));

describe('Theme rendered on the server', () => {
	it('sends no data-theme without a choice, so the first paint is not a flash of the light mode', () => {
		const { body } = render(Theme, { props: { storageKey: 'theme', children } });
		expect(body).toContain('class="telar"');
		expect(body).not.toContain('data-theme');
	});

	it('sends the mode of a choice it was given', () => {
		const { body } = render(Theme, { props: { storageKey: 'theme', choice: 'dark', children } });
		expect(body).toContain('data-theme="dark"');
	});
});
