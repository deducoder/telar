// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import TimePicker from '../TimePicker.svelte';

describe('TimePicker rendered on the server', () => {
	it('is the field of a time of the browser, with its name, its step and its limits, so it works without script', () => {
		const { body } = render(TimePicker, { props: { id: 'time', label: 'Hora de entrega', value: '17:00', name: 'time', min: '09:10', max: '18:20', step: 15, hourCycle: 12, required: true } });
		const input = body.match(/<input[^>]*>/)![0];
		// The browser counts its steps from `min`: it is the first time that is offered
		for (const said of ['type="time"', 'id="time"', 'name="time"', 'value="17:00"', 'min="09:15"', 'max="18:15"', 'step="900"', 'required']) expect(input).toContain(said);
		expect(input).not.toMatch(/aria-hidden|tabindex/);
		expect(body).toMatch(/<label[^>]*for="time"[^>]*>(<!---->)?Hora de entrega/);
		expect(body).not.toContain('<button');
		expect(body).not.toContain('role="dialog"');
	});
});
