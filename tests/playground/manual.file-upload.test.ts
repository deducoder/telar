import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/file-upload';
import { attempt } from './manual/docs/file-upload/try-crop-frame';
import { said } from './written';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/file-upload/${id}.svelte`, import.meta.url)), 'utf8');
const section = (id: string) => docs.sections.find((one) => one.id === id)!;
const textOf = (id: string) => said(section(id).blocks).join('\n');

describe('the page of File upload shows it where a product uses it', () => {
	it('has one example in each section of examples, and each one draws FileUpload', () => {
		const ids = docs.sections.flatMap((one) => one.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : [])));
		expect(ids).toEqual(['in-a-form', 'photos-in-a-grid', 'profile-photo', 'in-a-row', 'in-a-message']);
		for (const id of ids) expect(example(id), id).toMatch(/<FileUpload\b/);
	});

	it('is in a form with its name, and says that the files travel with it, also without JavaScript', () => {
		expect(example('in-a-form')).toMatch(/<form[^]*<FileUpload label="[^"]+" name="[^"]+"[^>]*\bmultiple max=\{\d\}[^]*type="submit"/);
		expect(textOf('in-a-form')).toMatch(/los archivos viajan con lo demás al enviar, también sin JavaScript/);
	});

	it('is a profile photo, round and framed', () => {
		expect(example('profile-photo')).toMatch(/<FileUpload [^>]*photo shape="round" crop/);
	});

	it('is one button in a row and in a message, which tell what did not go in', () => {
		for (const id of ['in-a-row', 'in-a-message']) expect(example(id), id).toMatch(/<FileUpload\s+compact[^]*onreject=/);
		expect(textOf('in-a-row')).toMatch(/Qué falta y qué falló lo dice la fila/);
	});
});

describe('the page of File upload shows how a round photo is framed', () => {
	it('draws the frame with CropFrame', () => {
		expect(section('framing-a-round-photo').blocks.flatMap((block) => (block.type === 'try' ? [block.id] : []))).toEqual(['try-crop-frame']);
		const code = example('try-crop-frame');
		expect(code).toMatch(/import CropFrame from '[./]+\/components\/CropFrame\/CropFrame\.svelte'/);
		expect(code).toMatch(/<CropFrame \{\.\.\.props\} label="[^"]+" zoomInLabel="[^"]+" zoomOutLabel="[^"]+" \/>/);
		for (const [, props] of attempt.picks.find(({ prop }) => prop === 'file')!.options) expect(props.file).toBeInstanceOf(File);
		expect(code).not.toMatch(/class="t-crop/);
	});

	it('says when the frame opens, what the person does in it, what confirming and closing do, and its limits', () => {
		const text = textOf('framing-a-round-photo');
		expect(text).toMatch(/<code>shape="round"<\/code> y <code>crop<\/code>/);
		expect(text).toMatch(/llega centrada y llenando el círculo/);
		expect(text).toMatch(/entre llenar el círculo y cuatro veces/);
		expect(text).toMatch(/Nunca queda un hueco dentro del círculo/);
		expect(text).toMatch(/El botón que termina usa la foto como se ve; cerrar conserva la que había/);
		expect(text).toMatch(/Sin JavaScript la foto viaja entera/);
		expect(text).toMatch(/Solo para una foto que se muestra en un círculo/);
	});
});
