// @vitest-environment jsdom
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CropLayer from '../CropLayer.svelte';

const texts = { title: 'Encuadra la foto', doneLabel: 'Usar foto', closeLabel: 'Cerrar', frameLabel: 'Mueve la foto', zoomInLabel: 'Acercar', zoomOutLabel: 'Alejar' };
const file = new File(['x'], 'foto.png', { type: 'image/png' });
let app: ReturnType<typeof mount> | undefined;
const heard: string[] = [];

beforeEach(() => {
	heard.length = 0;
	vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
	window.matchMedia = (media) => Object.assign(new EventTarget(), { matches: false, media }) as MediaQueryList;
	URL.createObjectURL = () => 'blob:foto';
	URL.revokeObjectURL = () => {};
	app = mount(CropLayer, { target: document.body, props: { file, texts, onframe: () => heard.push('frame'), onunfit: () => heard.push('unfit'), onclose: () => heard.push('close') } });
	flushSync();
});
afterEach(() => {
	if (app) unmount(app);
	vi.unstubAllGlobals();
});

describe('CropLayer', () => {
	it('says that an image the browser does not draw cannot be framed, and closes', () => {
		document.querySelector('.t-crop-img')!.dispatchEvent(new Event('error'));
		flushSync();
		expect(heard).toEqual(['unfit', 'close']);
	});

	it('tells only that it closed when the person closes it', () => {
		document.querySelector<HTMLElement>('[aria-label="Cerrar"]')!.click();
		flushSync();
		expect(heard).toEqual(['close']);
	});
});
