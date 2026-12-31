// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import FileUploadFixture from '../../../tests/browser/fixtures/FileUploadFixture.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

/** A FileUpload with what a product passes to it and the list it starts with. */
function draw(given: object, start?: object[], props: Record<string, string> = {}) {
	mounted = mount(FileUploadFixture, { target: document.body, props: { given: JSON.stringify(given), ...(start ? { start: JSON.stringify(start) } : {}), ...props } });
	flushSync();
}

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();
const named = (name: string) => all(`button[aria-label="${name}"]`);
const heard = () => document.querySelector('.telar')!.getAttribute('data-heard');

describe('one photo in a FileUpload', () => {
	it('carries the symbol of the product when it is empty', () => {
		draw({ photo: true, label: 'Foto del producto', accept: 'image/*', icon: 'M0-960h960v960H0Z' });
		expect(all('.t-upload path').map((one) => one.getAttribute('d'))).toEqual(['M0-960h960v960H0Z']);
	});

	it('is any image when the product says no types', () => {
		draw({ photo: true, label: 'Foto', accept: null });
		expect(document.querySelector('input[type=file]')!.getAttribute('accept')).toBe('image/*');
	});
});

describe('the files of a FileUpload', () => {
	it('go up from 0 to 100, whatever the product says', () => {
		draw({ multiple: true }, [{ name: 'A.pdf', size: 1000, progress: -3 }, { name: 'B.pdf', size: 1000, progress: 140.4 }, { name: 'C.pdf', size: 1000, progress: 33.333 }]);
		expect(all('small').map(text)).toEqual(['0 %', '100 %', '33 %']);
	});

	it('are not taken off nor tried again while it is disabled', () => {
		draw({ multiple: true, name: 'papeles', disabled: true }, [{ name: 'A.pdf' }, { name: 'B.pdf', error: 'No se subió.' }], { retries: '1' });
		expect(all('.t-file-off:disabled')).toHaveLength(2);
		expect(all('.t-file-again')).toHaveLength(0);
		expect(text(document.querySelector('.t-file > [role=status]'))).toBe('PDF o foto, hasta 5 MB cada uno.');
	});

	it('are tried again on their square of a grid when they fail, and which one it was and what happened go under them', () => {
		draw({ multiple: true, grid: true, label: 'Fotos del local', accept: 'image/*' }, [{ name: 'Fachada.jpg', image: '/ana.jpg' }, { name: 'Café de olla.jpg', image: '/ana.jpg' }, { name: 'Acta.pdf' }], { retries: '1' });
		(window as any).item(1, { error: 'No se subió.' });
		flushSync();
		const again = named('Reintentar Café de olla.jpg');
		expect(again).toHaveLength(1);
		again[0].click();
		flushSync();
		expect(heard()).toBe('retry: Café de olla.jpg');
		expect(text(document.querySelector('.t-file-failed'))).toBe('Café de olla.jpg: no se subió.');
		expect(all('.t-file-failed .t-ico')).toHaveLength(1);
		expect(named('Quitar Café de olla.jpg')).toHaveLength(1);
	});
});
