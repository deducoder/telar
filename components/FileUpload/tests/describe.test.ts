import { describe, expect, it } from 'vitest';
import { cut, ending, weight } from '../describe';

describe('how a file is told', () => {
	it('keeps the end of its name, and cuts no accent nor emoji in two', () => {
		expect(cut('Contrato 2026.pdf')).toEqual(['Contrato ', '2026.pdf']);
		expect(cut('a.pdf')).toEqual(['', 'a.pdf']);
		// As a Mac writes an accent: a letter and its mark apart
		expect(cut('Menú de cenás.pdf'.normalize('NFD')).join('')).toBe('Menú de cenás.pdf');
		expect(cut('Fotos 🌮123.pdf')).toEqual(['Fotos ', '🌮123.pdf']);
	});

	it('says what it weighs in the unit that fits', () => {
		expect([0, 1, 999, 830_000, 999_600, 1_240_000, 5_000_000, 999_970_000, 2_500_000_000].map(weight)).toEqual(['0 KB', '1 KB', '1 KB', '830 KB', '1 MB', '1.2 MB', '5 MB', '1 GB', '2.5 GB']);
	});

	it('says its type by the end of its name, and nothing for a name without one', () => {
		expect(['a.pdf', 'plano.final.DWG', 'sin tipo', '.gitignore', 'v1. Carta del local'].map(ending)).toEqual(['PDF', 'DWG', '', '', '']);
	});
});
