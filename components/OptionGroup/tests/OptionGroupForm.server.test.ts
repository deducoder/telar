import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import OptionGroup from '../OptionGroup.svelte';

const options = [
	{ value: 'a', label: 'Mensual' },
	{ value: 'b', label: 'Anual' }
];

describe('a segmented OptionGroup with a name rendered on the server', () => {
	it('draws a real radio for each option, the chosen one checked, so a form sends it without JavaScript', () => {
		const body = render(OptionGroup, { props: { options, value: 'b', label: 'Plan', name: 'plan' } }).body;
		expect(body.match(/<input[^>]*type="radio"[^>]*>/g)).toHaveLength(2);
		expect(body).toMatch(/<input[^>]*name="plan"[^>]*value="b"[^>]*checked|<input[^>]*value="b"[^>]*name="plan"[^>]*checked|<input[^>]*checked[^>]*value="b"/);
		expect(body).not.toMatch(/type="hidden"/);
	});
});
