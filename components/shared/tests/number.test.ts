import { describe, expect, it } from 'vitest';
import { sayNumber } from '../number';

describe('a number that is said whole', () => {
	it.each([
		['with its commas', 12500, 'number', undefined, '12,500'],
		['with the decimals it has', 2.5, 'number', undefined, '2.5'],
		['as an amount, with the decimals of its currency', 1200, 'money', undefined, '$1,200.00'],
		['as an amount without them', 1200, 'money', 0, '$1,200'],
		['as an amount under zero, with the minus before its sign', -50, 'money', 0, '-$50'],
		['as a percentage, that stays with its number in a line', 15, 'percent', undefined, '15\u00a0%']
	] as const)('goes %s', (_, value, type, decimals, said) => {
		expect(sayNumber(value, type, 'MXN', decimals)).toBe(said);
	});
});
