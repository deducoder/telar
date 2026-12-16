import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/inputs';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/inputs/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'upload-crop');

describe('the Inputs page of the manual shows how a round photo is framed', () => {
	it('has it after Upload in a form, with the frame drawn by CropFrame', () => {
		expect(section).toBeDefined();
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('upload-crop')).toBe(ids.indexOf('upload-form') + 1);
		expect(section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toEqual(['upload-crop']);
		const code = example('upload-crop');
		expect(code).toMatch(/import CropFrame from '[./]+\/components\/CropFrame\/CropFrame\.svelte'/);
		expect(code).toMatch(/<CropFrame file=\{[a-zA-Z]+\} label="[^"]+" zoomInLabel="[^"]+" zoomOutLabel="[^"]+" \/>/);
		expect(code).not.toMatch(/class="t-crop/);
	});

	it('says when the sheet opens, what the person does in it, what confirming and closing do, and its limits', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : block.type === 'rules' ? block.items : [])).join('\n');
		expect(text).toMatch(/<code>round<\/code> y <code>crop<\/code>/);
		expect(text).toMatch(/llega centrada y llenando el círculo/);
		expect(text).toMatch(/entre llenar el círculo y cuatro veces/);
		expect(text).toMatch(/Nunca queda un hueco dentro del círculo/);
		expect(text).toMatch(/El check de la hoja usa la foto como se ve; cerrar la hoja conserva la que había/);
		expect(text).toMatch(/Sin JavaScript la foto viaja entera/);
		expect(text).toMatch(/Solo para una foto que se muestra en un círculo/);
	});
});
