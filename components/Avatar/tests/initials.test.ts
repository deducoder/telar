import { describe, expect, it } from 'vitest';
import { initials } from '../initials';

describe('the initials of a name', () => {
	it.each([
		['Ana Ruiz', 'AR'],
		['Ana María de la Cruz Ruiz', 'AR'],
		['  Luis\t Mora  ', 'LM'],
		['Mariana', 'M'],
		['ana ruiz', 'AR']
	])('are the first letter of the first and of the last word: %s', (name, letters) => {
		expect(initials(name)).toBe(letters);
	});

	it.each([
		['Óscar Niño', 'ÓN'],
		['O\u0301scar N\u0303ando', 'ÓÑ'],
		['Ñico Álvarez', 'ÑÁ'],
		['élodie ñu', 'ÉÑ'],
		['Q\u0303ora', 'Q\u0303']
	])('keep the accent and the tilde of their letter, written in one sign or in two: %s', (name, letters) => {
		expect(initials(name)).toBe(letters);
	});

	it.each([
		['🌸 Ana Ruiz 🌸', 'AR'],
		['👩🏽‍💻Ana (Ruiz)', 'AR'],
		['«Ana» —Ruiz', 'AR'],
		['Ana 🌸', 'A'],
		['1️⃣ Ana Ruiz', 'AR'],
		['Ⓐ Luis Mora', 'LM']
	])('are never a symbol nor an emoji: %s', (name, letters) => {
		expect(initials(name)).toBe(letters);
	});

	it.each([
		['Equipo 7', 'E7'],
		['3 Ríos', '3R'],
		['Леся Українка', 'ЛУ'],
		['王小明', '王']
	])('take a number next to letters, and the letters of any script: %s', (name, letters) => {
		expect(initials(name)).toBe(letters);
	});

	it.each(['55 1234 5678', '+52 (55) 1234-5678', '', '   ', '🌸', '—'])('are none in a name without letters: "%s"', (name) => {
		expect(initials(name)).toBe('');
	});
});
