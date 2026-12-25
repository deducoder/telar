import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import RangeField from '../RangeField.svelte';

describe('RangeField rendered on the server', () => {
	it('draws the start and the end with their names and values, so the form sends them without JavaScript', () => {
		const body = render(RangeField, { props: { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', start: '09:00', end: '11:00', startName: 'desde', endName: 'hasta', type: 'time' } }).body;
		expect(body).toMatch(/<input[^>]*name="desde"[^>]*value="09:00"|<input[^>]*value="09:00"[^>]*name="desde"/);
		expect(body).toMatch(/<input[^>]*name="hasta"[^>]*value="11:00"|<input[^>]*value="11:00"[^>]*name="hasta"/);
	});

	it.each([
		['quantity', 2, 8, '2', '8'],
		['number', 1000, 12500, '1000', '12500'],
		['money', 150, 900.5, '150', '900.5'],
		['percent', 10, 25, '10', '25'],
		['date', '2026-12-14', '2026-12-18', '2026-12-14', '2026-12-18']
	] as const)('sends a %s from %s to %s with the names of its ends, to the form it is given', (type, start, end, from, to) => {
		const body = render(RangeField, { props: { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', type: type as 'money', start: start as number, end: end as number, startName: 'desde', endName: 'hasta', form: 'far', decreaseLabel: 'Menos', increaseLabel: 'Más' } }).body;
		const sent = [...body.matchAll(/<input[^>]*>/g)].map(([tag]) => tag).filter((tag) => / name="/.test(tag));
		expect(sent.map((tag) => [/ name="([^"]*)"/, / value="([^"]*)"/, / form="([^"]*)"/].map((one) => one.exec(tag)?.[1]))).toEqual([['desde', from, 'far'], ['hasta', to, 'far']]);
	});

	it.each(['number', 'money', 'percent', 'date', 'time'] as const)('leaves to the browser that both boxes of a required %s are filled', (type) => {
		const body = render(RangeField, { props: { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', type, required: true, startName: 'desde', endName: 'hasta' } }).body;
		expect([...body.matchAll(/<input[^>]*>/g)].filter(([tag]) => / required/.test(tag) && !/type="hidden"/.test(tag))).toHaveLength(2);
	});

	it('draws the error of the product already marked', () => {
		const body = render(RangeField, { props: { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'x', start: '09:00', end: '11:00', type: 'time', invalid: 'Se encima con otro turno' } }).body;
		expect(body.match(/aria-invalid="true"/g)).toHaveLength(2);
		expect(body).toContain('Se encima con otro turno');
	});
});
