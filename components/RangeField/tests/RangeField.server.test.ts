import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import RangeField from '../RangeField.svelte';

describe('RangeField rendered on the server', () => {
	it('draws the start and the end with their names and values, so the form sends them without JavaScript', () => {
		const body = render(RangeField, { props: { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', start: '09:00', end: '11:00', startName: 'desde', endName: 'hasta', type: 'time' } }).body;
		expect(body).toMatch(/<input[^>]*name="desde"[^>]*value="09:00"|<input[^>]*value="09:00"[^>]*name="desde"/);
		expect(body).toMatch(/<input[^>]*name="hasta"[^>]*value="11:00"|<input[^>]*value="11:00"[^>]*name="hasta"/);
	});

	it('draws the error of the product already marked', () => {
		const body = render(RangeField, { props: { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', start: '09:00', end: '11:00', invalid: 'Se encima con otro turno' } }).body;
		expect(body.match(/aria-invalid="true"/g)).toHaveLength(2);
		expect(body).toContain('Se encima con otro turno');
	});
});
