import { describe, expect, it } from 'vitest';
import { accepts, typeOf } from '../accept';

const file = (name: string, type = '', size = 10) => new File([new Uint8Array(size)], name, { type });

describe('what a field of files accepts', () => {
	it('is a type, a family of them or the end of a name, in any case', () => {
		expect(accepts(file('a.pdf', 'application/pdf'), 'image/*, application/pdf')).toBe(true);
		expect(accepts(file('a.jpg', 'image/jpeg'), 'image/*')).toBe(true);
		expect(accepts(file('A.PDF', 'application/pdf'), '.pdf')).toBe(true);
		expect(accepts(file('a.mov', 'video/quicktime'), 'image/*,application/pdf')).toBe(false);
	});

	it('goes by the end of the name when the browser does not know the type', () => {
		expect(typeOf(file('IMG_1.HEIC'))).toBe('image/heic');
		expect(accepts(file('IMG_1.HEIC'), 'image/*')).toBe(true);
		expect(accepts(file('a.pdf'), 'application/pdf')).toBe(true);
		expect(accepts(file('sin extension'), 'application/pdf,image/*')).toBe(false);
		// Words that every object of JavaScript has are not a type
		expect(typeOf(file('plano.constructor'))).toBe('');
		expect(accepts(file('plano.__proto__'), 'image/*')).toBe(false);
		expect(accepts(file('a.pdf', 'image/png'), 'application/pdf')).toBe(false);
	});

	it('is any type when it says none, and never one that weighs more than it takes', () => {
		expect(accepts(file('datos'))).toBe(true);
		for (const any of ['*/*', '*', 'image/png, */*']) expect(accepts(file('a.pdf', 'application/pdf'), any), any).toBe(true);
		expect(accepts(file('a.pdf', 'application/pdf', 11), '.pdf', 10)).toBe(false);
		expect(accepts(file('a.pdf', 'application/pdf', 10), '.pdf', 10)).toBe(true);
	});
});
