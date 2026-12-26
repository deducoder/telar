// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import Tabs from '../Tabs.svelte';

const content = (text: string) => createRawSnippet(() => ({ render: () => `<p>${text}</p>` }));

describe('Tabs rendered on the server', () => {
	it('brings the current tab chosen and its content seen before any script runs, and the others hidden', () => {
		const { body } = render(Tabs, { props: { label: 'Project', current: 1, tabs: ['Summary', 'Files', 'Notes'].map((label) => ({ label, content: content(`The ${label}`) })) } });
		const panels = [...body.matchAll(/<div[^>]*role="tabpanel"[^>]*>/g)].map(([tag]) => / hidden(=""|[\s>])/.test(tag));
		expect(panels).toEqual([true, false, true]);
		expect([...body.matchAll(/aria-selected="(\w+)"/g)].map((one) => one[1])).toEqual(['false', 'true', 'false']);
		expect(body).toContain('--shown:1');
	});
});
