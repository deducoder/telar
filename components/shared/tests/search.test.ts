import { describe, expect, it } from 'vitest';
import { fold, mark } from '../search';

describe('a text as it is compared', () => {
	it('folds case, accents and spaces', () => {
		expect(fold('  ÍCONOS   Sección ')).toBe('iconos seccion');
	});
});

describe('marking what matches in a title', () => {
	it('splits the title around the part that matches, as it is written', () => {
		expect(mark('Color roles', 'RO')).toEqual(['Color ', 'ro', 'les']);
		expect(mark('Instalación rápida', 'cion ra')).toEqual(['Instala', 'ción rá', 'pida']);
		expect(mark('Instalación', 'ción')).toEqual(['Instala', 'ción', '']);
	});

	it('marks nothing when the text is only in another name, or empty', () => {
		expect(mark('Cambiar tema', 'oscuro')).toEqual(['Cambiar tema', '', '']);
		expect(mark('Cambiar tema', '  ')).toEqual(['Cambiar tema', '', '']);
	});

	it('keeps the letters of a title written with separate accents', () => {
		expect(mark('Sección'.normalize('NFD'), 'ccio')).toEqual(['Se', 'cció'.normalize('NFD'), 'n']);
	});
});
