// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import DatePicker from '../DatePicker.svelte';

describe('DatePicker rendered on the server', () => {
	it('is the field of a date of the browser, with its name and its limits, so it works without script', () => {
		const { body } = render(DatePicker, { props: { id: 'day', label: 'Fecha de inicio', value: '2026-12-22', name: 'day', min: '2026-12-01', max: '2026-12-31', required: true } });
		const input = body.match(/<input[^>]*>/)![0];
		for (const said of ['type="date"', 'id="day"', 'name="day"', 'value="2026-12-22"', 'min="2026-12-01"', 'max="2026-12-31"', 'required']) expect(input).toContain(said);
		expect(input).not.toMatch(/aria-hidden|tabindex/);
		expect(body).toMatch(/<label[^>]*for="day"[^>]*>(<!---->)?Fecha de inicio/);
		expect(body).not.toContain('<button');
		expect(body).not.toContain('role="dialog"');
	});
});
