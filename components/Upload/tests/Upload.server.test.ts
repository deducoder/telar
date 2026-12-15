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

	it('labels its file field with the label of the field, above the box', () => {
		const body = render(Upload, { props: { ...texts, name: 'foto', label: 'Foto del platillo' } }).body;
		const id = body.match(/<input[^>]*type="file"[^>]*id="([^"]+)"|<input[^>]*id="([^"]+)"[^>]*type="file"/)!.slice(1).find(Boolean);
		expect(body).toMatch(new RegExp(`<label[^>]*class="t-label"[^>]*for="${id}"[^>]*>Foto del platillo</label>|<label[^>]*for="${id}"[^>]*class="t-label"[^>]*>Foto del platillo</label>`));
	});

	it('marks a chosen photo with a camera that is only seen', () => {
		const body = render(Upload, { props: { ...texts, name: 'foto', image: 'a.jpg' } }).body;
		expect(body).toMatch(/<span class="t-iconbtn t-iconbtn--float t-upload-cam" aria-hidden="true">/);
		expect(render(Upload, { props: { ...texts, name: 'foto' } }).body).not.toContain('t-upload-cam');
	});

	it('marks a saved photo that opens a page or a menu with the same camera, also without JavaScript', () => {
		const camera = /<span class="t-iconbtn t-iconbtn--float t-upload-cam" aria-hidden="true">/;
		expect(render(Upload, { props: { ...texts, image: 'a.jpg', href: '/logo' } }).body).toMatch(camera);
		expect(render(Upload, { props: { ...texts, image: 'a.jpg' } }).body).toMatch(camera);
		expect(render(Upload, { props: { ...texts } }).body).not.toContain('t-upload-cam');
		expect(render(Upload, { props: { ...texts, image: 'a.jpg', progress: 40 } }).body).not.toContain('t-upload-cam');
	});

describe('a round Upload with crop rendered on the server', () => {
	it('draws no sheet and no frame, and its file field stays in its form: without JavaScript the photo is sent whole', () => {
		const crop = { title: 'Encuadra la foto', doneLabel: 'Usar foto', closeLabel: 'Cerrar', frameLabel: 'Mueve la foto', zoomInLabel: 'Acercar', zoomOutLabel: 'Alejar' };
		const body = render(Upload, { props: { ...texts, name: 'foto', round: true, crop } }).body;
		expect(body).not.toMatch(/t-sheet|t-crop|Encuadra la foto/);
		expect(body.match(/<input[^>]*type="file"[^>]*>/)![0]).toContain('name="foto"');
		expect(body).toBe(render(Upload, { props: { ...texts, name: 'foto', round: true } }).body);
	});
});
});
