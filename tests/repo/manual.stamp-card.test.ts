import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/code-display';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/code-display/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'without-a-code');

describe('the Code display page of the manual shows the reward card without a code', () => {
	it('has it after the paused card, drawn with StampCard and no QR, code or button', () => {
		expect(section).toBeDefined();
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('without-a-code')).toBe(ids.indexOf('paused') + 1);
		expect(section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toEqual(['without-a-code']);
		const code = example('without-a-code');
		expect(code).toMatch(/import StampCard from '[./]+\/components\/StampCard\/StampCard\.svelte'/);
		expect(code).toMatch(/<StampCard title="[^"]+" progress="[^"]+" stamps=\{\{ total: \d+, earned: \d+, label: "[^"]+" \}\} logo=\{\{ src: logo, alt: "[^"]+" \}\} \/>/);
		expect(code).not.toMatch(/t-qr|t-code-v|<button|CodeDisplay/);
	});

	it('says when each card goes: with a code where it is scanned, without it where it is only read', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/Donde no hay nada que escanear/);
		expect(text).toMatch(/cómo va la tarjeta, o cómo será antes de tenerla/);
		expect(text).toMatch(/Donde la persona muestra su código, va la tarjeta con el QR y el código; nunca las dos juntas/);
	});

	it('shows the logo of the business over the title, and says its rule', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/El logotipo del negocio va arriba del título, en un círculo de 48 que llena; sin él, la tarjeta va igual/);
		expect(text).toMatch(/<code>alt<\/code> es el nombre del negocio/);
	});
});
