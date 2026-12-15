import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/inputs';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/inputs/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'upload-form');
const uploads = (code: string) => [...code.matchAll(/<Upload\b[\s\S]*?\/>/g)].map((one) => one[0]);

describe('the Inputs page of the manual shows Upload in a form', () => {
	it('draws it empty, uploading, with an error, with its photo square and round, and disabled, each one inside a form with its name', () => {
		expect(section).toBeDefined();
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['upload-form', 'upload-form-photo', 'upload-form-disabled']);
		for (const id of demos) {
			const code = example(id);
			expect(code, id).toMatch(/<form/);
			for (const one of uploads(code)) expect(one, id).toMatch(/\bname="[^"]+"[\s\S]*\blabel="[^"]+"/);
		}
		const states = uploads(example('upload-form'));
		expect(states).toHaveLength(3);
		expect(states[1]).toMatch(/progress=\{\d+\}/);
		expect(states[2]).toMatch(/error="[^"]+"/);
		const photos = uploads(example('upload-form-photo'));
		expect(photos).toHaveLength(2);
		for (const one of photos) expect(one).toMatch(/image=/);
		expect(photos[1]).toMatch(/\bround\b/);
		expect(uploads(example('upload-form-disabled'))[0]).toMatch(/disabled[\s\S]*disabledReason="[^"]+"/);
	});

	it('says that the photo travels with its form, that tapping the box chooses another, and that it is not removed there', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : block.type === 'rules' ? block.items : [])).join('\n');
		expect(text).toMatch(/sin JavaScript/);
		expect(text).toMatch(/cámara/);
		expect(text).toMatch(/no se quita/);
	});

	it('says that a logo fills the round box, over the background of the cards, as in Identity', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/llena el círculo, centrada/);
		expect(text).toMatch(/donde es transparente se ve el fondo de las tarjetas/);
		expect(text).toMatch(/<code>Identity<\/code> con <code>logo<\/code>/);
		expect(JSON.stringify(docs)).not.toMatch(/Nunca un logotipo recortado/);
	});
});
