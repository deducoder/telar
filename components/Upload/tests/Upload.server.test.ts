import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Upload from '../Upload.svelte';

const texts = { accept: 'image/jpeg,image/png', emptyLabel: 'Agregar foto', editLabel: 'Cambiar', editAriaLabel: 'Cambiar foto', chooseAnotherLabel: 'Elegir otra', removeLabel: 'Quitar', progressLabel: 'Subiendo', rejectedText: 'No es una foto' };

describe('Upload with a name rendered on the server', () => {
	it('draws its file field with the name, and the box is its label, so a form sends the photo without JavaScript', () => {
		const body = render(Upload, { props: { ...texts, name: 'foto' } }).body;
		const input = body.match(/<input[^>]*type="file"[^>]*>/)![0];
		expect(input).toContain('name="foto"');
		expect(input).not.toMatch(/\shidden(\s|=|>)/);
		const id = input.match(/id="([^"]+)"/)![1];
		expect(body).toMatch(new RegExp(`<label[^>]*class="t-upload[^"]*"[^>]*for="${id}"|<label[^>]*for="${id}"[^>]*class="t-upload`));
	});

	it('keeps the box a label once a photo is chosen', () => {
		const body = render(Upload, { props: { ...texts, name: 'foto', image: 'a.jpg' } }).body;
		expect(body).toMatch(/<label[^>]*class="t-upload/);
		expect(body).not.toContain('aria-haspopup');
		// The photo says nothing in words: its field is named by what a tap does
		expect(body.match(/<input[^>]*type="file"[^>]*>/)![0]).toContain('aria-label="Cambiar foto"');
	});
});
