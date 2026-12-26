import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('what a screen reader hears of a Button that cannot be used', () => {
	it('is its name, that it is disabled and why, after what the product says of it, and it does not answer', async () => {
		const page = await openFixture('ButtonHeardFixture', { width: 390, height: 844, theme: behaviorThemes[0] });
		try {
			// The accessible description is compared whole: the reason written under the button is not enough for it
			const heard = (name: string, disabled: boolean, description: string) => page.raw.getByRole('button', { name, disabled, description, exact: true }).count();
			expect(await heard('Eliminar', true, 'Tiene 3 elementos.')).toBe(1);
			expect(await heard('Publicar', true, 'Se guarda como borrador. Falta el precio.')).toBe(1);
			expect(await heard('Guardar', false, '')).toBe(1);
			for (const name of ['Eliminar', 'Publicar']) {
				const box = (await page.raw.getByRole('button', { name, exact: true }).boundingBox())!;
				await page.raw.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
			}
			expect(await page.raw.textContent('#taps')).toBe('0');
			await page.raw.getByRole('button', { name: 'Guardar', exact: true }).click();
			expect(await page.raw.textContent('#taps')).toBe('1');
		} finally {
			await page.close();
		}
	});
});
