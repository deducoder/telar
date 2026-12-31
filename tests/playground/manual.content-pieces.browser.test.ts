import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';
import { openPieceOf } from './drawn';

afterAll(closeHarness);

const open = (name: string, width = 1280) => openManual(`components/${name}`, { width, height: 844, touch: width < 720 });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, id: string, name: string, value: string) => box(page, id).getByLabel(name, { exact: true }).selectOption({ label: value });
const turn = (page: FixturePage, id: string, name: string) => box(page, id).getByRole('switch', { name }).click();
const code = (page: FixturePage, id: string) => box(page, id).locator('pre').first().innerText();

describe('the pages of the content pieces in the manual', () => {
	it('try Badge: its status, only its symbol and with no status', async () => {
		const page = await open('badges');
		try {
			const badge = box(page, 'try-badge').locator('[data-stage] .t-badge');
			await pick(page, 'try-badge', 'Estado', 'Falló');
			expect(await badge.getAttribute('class')).toContain('t-badge--danger');
			await turn(page, 'try-badge', 'Solo el símbolo');
			expect(await badge.getAttribute('aria-label')).toBe('Falló');
			await expect.poll(() => code(page, 'try-badge')).toMatch(/status="failed"\s+\d*\s*label="Falló"\s+\d*\s*compact/);
			await pick(page, 'try-badge', 'Estado', 'Sin estado');
			expect((await badge.innerText()).trim()).toBe('Nuevo');
			await pick(page, 'try-badge', 'Tono', 'Acento');
			expect(await badge.getAttribute('class')).toContain('t-badge--accent');
			await expect.poll(() => code(page, 'try-badge')).not.toContain('compact');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Images in the manual', () => {
	it('tries LazyImage: a photo, one that fails and none, in each ratio', async () => {
		const page = await open('images');
		try {
			const stage = box(page, 'try-images').locator('[data-stage]');
			await stage.locator('img.t-img').waitFor();
			await pick(page, 'try-images', 'Proporción', '1 a 1');
			expect(await stage.locator('img').getAttribute('class')).toContain('t-img--1x1');
			await pick(page, 'try-images', 'Foto', 'No cargó');
			await stage.locator('.t-img--failed[aria-label="Elemento uno sobre una mesa"]').waitFor();
			await pick(page, 'try-images', 'Foto', 'Sin foto');
			await turn(page, 'try-images', 'Nombre en su lugar');
			await expect.poll(() => stage.locator('.t-img-name').textContent()).toBe('Elemento uno');
			await expect.poll(() => code(page, 'try-images')).toMatch(/ratio="1x1"\s+\d*\s*name="Elemento uno"/);
			expect(await code(page, 'try-images')).not.toContain('src=');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Line items in the manual', () => {
	it('tries a line that slides: its parts, its removal and back', async () => {
		const page = await open('line-items');
		try {
			const stage = box(page, 'try-line-items').locator('[data-stage]');
			await stage.locator('.t-swipe').waitFor();
			await turn(page, 'try-line-items', 'Con foto');
			await turn(page, 'try-line-items', 'Con detalle');
			await expect.poll(() => stage.locator('.t-img, small').count()).toBe(0);
			await expect.poll(() => code(page, 'try-line-items')).not.toMatch(/t-img|<small>|#if (photo|detail)/);
			await stage.getByRole('button', { name: 'Quitar Elemento uno' }).press('Enter');
			await stage.getByRole('button', { name: 'Volver a ponerlo' }).click();
			await stage.locator('.t-swipe').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Meter in the manual', () => {
	it('tries Meter: how much there is, of how much, and what it says when full', async () => {
		const page = await open('meter');
		try {
			const meter = box(page, 'try-meter').getByRole('meter');
			await pick(page, 'try-meter', 'Cuánto hay', 'Todo');
			await expect.poll(() => meter.getAttribute('aria-valuetext')).toBe('50 de 50 · lleno');
			await pick(page, 'try-meter', 'De cuánto', 'De 200');
			await turn(page, 'try-meter', 'Dice que está lleno');
			await expect.poll(() => meter.getAttribute('aria-valuetext')).toBe('200 de 200');
			await expect.poll(() => code(page, 'try-meter')).toMatch(/value=\{200\}\s+\d*\s*max=\{200\}\s+\d*\s*valueLabel="200 de 200"/);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Page dots in the manual', () => {
	it('tries the dots: one per card, none with a single one', async () => {
		const page = await open('page-dots', 390);
		try {
			const stage = box(page, 'try-page-dots').locator('[data-stage]');
			const dots = stage.locator('.t-dots > span[aria-current]');
			await expect.poll(() => dots.count()).toBe(3);
			await pick(page, 'try-page-dots', 'Cuántas tarjetas', 'Cinco');
			await expect.poll(() => dots.count()).toBe(5);
			await stage.locator('.slides').evaluate((row) => row.scrollTo({ left: row.scrollWidth, behavior: 'instant' }));
			await expect.poll(() => dots.last().getAttribute('aria-current')).toBe('true');
			await pick(page, 'try-page-dots', 'Cuántas tarjetas', 'Una');
			await expect.poll(() => stage.locator('.t-dots').count()).toBe(0);
			await box(page, 'try-page-dots').getByRole('button', { name: 'Ver código' }).click();
			await expect.poll(() => code(page, 'try-page-dots')).toContain('let count = $state<number>(1);');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of QR code in the manual', () => {
	it('tries QrCode: what it carries, its correction and its size', async () => {
		const page = await open('qr-code');
		try {
			const stage = box(page, 'try-qr-code').locator('[data-stage]');
			const squares = () => stage.locator('.t-qr').getAttribute('viewBox');
			await stage.locator('.t-qrtile').waitFor();
			const before = await squares();
			await pick(page, 'try-qr-code', 'Corrección', 'H, la mayor');
			await expect.poll(squares).not.toBe(before);
			await pick(page, 'try-qr-code', 'Tamaño', 'Chico, 160');
			await expect.poll(async () => (await stage.locator('.t-qrtile').boundingBox())!.width).toBe(160);
			await expect.poll(() => code(page, 'try-qr-code')).toMatch(/correction="H"\s+\d*\s*size="small"/);
			await pick(page, 'try-qr-code', 'Lo que lleva', 'Nada');
			await expect.poll(() => stage.locator('.t-qrtile').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Time left in the manual', () => {
	it('tries TimeLeft: how much is left, when it warns and what it says at the end', async () => {
		const page = await open('time-left');
		try {
			const stage = box(page, 'try-time-left').locator('[data-stage]');
			const badge = stage.locator('.t-badge');
			await badge.waitFor();
			expect((await badge.textContent())!.trim()).toContain('40 min');
			await pick(page, 'try-time-left', 'Le queda', '12 minutos');
			await expect.poll(() => badge.getAttribute('class')).toContain('t-badge--warning');
			await pick(page, 'try-time-left', 'Avisa a los', '5 minutos');
			await expect.poll(() => badge.getAttribute('class')).not.toContain('t-badge--warning');
			await pick(page, 'try-time-left', 'Le queda', 'Nada');
			await pick(page, 'try-time-left', 'Al terminar', 'Cerrado');
			await expect.poll(async () => (await badge.textContent())!.trim()).toBe('Cerrado');
			await expect.poll(() => code(page, 'try-time-left')).toMatch(/minutes=\{0\}[\s\S]*expiredLabel="Cerrado"/);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Feedback in the manual', () => {
	it('tries Notice: what touching it does and how it waits', async () => {
		const page = await open('feedback');
		try {
			const stage = box(page, 'try-notice').locator('[data-stage]');
			const notice = stage.locator('.t-notice');
			await notice.waitFor();
			await pick(page, 'try-notice', 'Ahora', 'Esperando');
			await expect.poll(() => stage.locator('button.t-notice').getAttribute('aria-busy')).toBe('true');
			await expect.poll(() => code(page, 'try-notice')).toMatch(/onactivate=\{\(\) => \{\}\}[\s\S]*busyLabel="Activando…"/);
			await pick(page, 'try-notice', 'Al tocarlo', 'Lleva a otra página');
			await expect.poll(() => stage.locator('a.t-notice').getAttribute('href')).toBe('/ayuda');
		} finally {
			await page.close();
		}
	}, 60000);

	it('tries Empty state and State head, which are only classes', async () => {
		const page = await open('feedback');
		try {
			const empty = box(page, 'try-empty-state').locator('[data-stage] .t-empty');
			await empty.waitFor();
			await turn(page, 'try-empty-state', 'Con el primer paso');
			await expect.poll(() => empty.locator('button').count()).toBe(0);
			await expect.poll(() => code(page, 'try-empty-state')).not.toContain('t-btn');
			await pick(page, 'try-state-head', 'Tono', 'Listo');
			await expect.poll(() => box(page, 'try-state-head').locator('[data-stage] .t-statehead--success').count()).toBe(1);
			await expect.poll(() => code(page, 'try-state-head')).toContain('t-statehead--success');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Progress in the manual', () => {
	it('tries Progress: how much it has done, where it ends and when it fails', async () => {
		const page = await open('progress');
		try {
			const bar = box(page, 'try-progress').locator('[data-stage] .t-progress');
			await bar.waitFor();
			await pick(page, 'try-progress', 'Cuánto lleva', 'Todo');
			await expect.poll(() => bar.getAttribute('class')).toContain('t-progress--success');
			await turn(page, 'try-progress', 'Falló');
			await expect.poll(() => bar.getAttribute('class')).toContain('t-progress--danger');
			await expect.poll(() => code(page, 'try-progress')).toContain('error="Se detuvo"');
			await pick(page, 'try-progress', 'Cuánto lleva', 'No se sabe');
			await expect.poll(() => bar.getAttribute('aria-valuenow')).toBeNull();
			await expect.poll(() => code(page, 'try-progress')).not.toContain('value=');
			// What a control added to the bar goes away with Reiniciar, as in its code
			await box(page, 'try-progress').getByRole('button', { name: 'Reiniciar ejemplo' }).click();
			await expect.poll(() => bar.getAttribute('class')).not.toContain('t-progress--danger');
			await expect.poll(() => code(page, 'try-progress')).not.toContain('error=');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the page of Toast in the manual', () => {
	it('tries a toast: its tone and its text, over the page and with no button in it', async () => {
		const page = await open('toast');
		try {
			const { frame } = await openPieceOf(page.raw, 'try-toast');
			const toast = frame.locator('.t-toast');
			await pick(page, 'try-toast', 'Tono', 'Error');
			await pick(page, 'try-toast', 'Texto', 'Con el destino');
			await frame.getByRole('button', { name: 'Mostrar el aviso' }).click();
			await expect.poll(() => toast.getAttribute('class')).toContain('t-notice--danger');
			await expect.poll(() => toast.innerText()).toContain('Pasó a Sección dos');
			expect(await toast.locator('button, a').count()).toBe(0);
			await expect.poll(() => code(page, 'try-toast')).toMatch(/\$state[^\n]*'danger'[\s\S]*Pasó a Sección dos/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws each toast as wide as its words, at the middle of its window', async () => {
		for (const width of [1280, 390]) {
			const page = await open('toast', width);
			try {
				for (const id of ['try-toast', 'state-success']) {
					const { frame } = await openPieceOf(page.raw, id);
					const measured = await frame.locator('.t-toast').evaluate((node) => {
						const { left, right, width } = node.getBoundingClientRect();
						return { width, off: Math.abs(left + right - innerWidth) };
					});
					expect(measured.width, `${id} at ${width}`).toBeLessThan(200);
					expect(measured.off, `${id} at ${width}`).toBeLessThan(2);
				}
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it('leads from the drawn states to what each state means, right under them and only there', async () => {
		const page = await open('toast');
		try {
			const link = page.raw.locator('main a[href*="foundations/states"]').filter({ hasText: 'States' });
			await box(page, 'state-success').or(page.raw.locator('#states')).first().waitFor();
			expect(await link.count()).toBe(1);
			expect(await link.evaluate((node) => node.closest('section')?.querySelector('h2')?.id)).toBe('states');
		} finally {
			await page.close();
		}
	}, 60000);
});
