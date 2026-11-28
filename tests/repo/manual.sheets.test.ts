import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/sheets';

const dir = fileURLToPath(new URL('./playground/manual/docs/sheets/', import.meta.url));
const examples = readdirSync(dir).map((file) => ({ id: file.replace('.svelte', ''), code: readFileSync(join(dir, file), 'utf8') }));
const blocks = docs.sections.flatMap((section) => section.blocks);
const rules = blocks.flatMap((block) => (block.type === 'rules' ? block.items : []));
const rows = blocks.flatMap((block) => (block.type === 'table' ? block.rows : []));
/** Everything the page says: its paragraphs, its rules and its rows, one by one. */
const said = [...blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])), ...rules, ...rows.map((row) => row.join(' | '))];
/** The heads of the sheets an example draws by hand (an action sheet is not a sheet). */
const heads = (code: string) => (/class="t-sheet[ "]/.test(code) ? [...code.matchAll(/<div class="t-sheet-head">([\s\S]*?)\n\t<\/div>/g)].map((one) => one[1]) : []);

describe('the Sheets page of the manual documents the sheet as it behaves', () => {
	it('puts the action that ends a sheet in the check of its head, and never at the bottom', () => {
		for (const one of said) expect(one).not.toMatch(/abajo, fija|al fondo|fija abajo|botón abajo|botones abajo|acción principal flota/i);
		expect(rows.map((row) => row[0])).toContain('Arriba a la derecha, check');
		for (const { id, code } of examples.filter((one) => one.id !== '4-with-options')) {
			expect(code, id).not.toMatch(/t-btn--primary t-btn--block/);
			for (const head of heads(code)) expect(head, id).toMatch(/class="t-iconbtn t-iconbtn--primary" aria-label="(Guardar|Listo)"/);
		}
		expect(examples.flatMap((one) => heads(one.code)).length).toBeGreaterThanOrEqual(3);
	});
});
