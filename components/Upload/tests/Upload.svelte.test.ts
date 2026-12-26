// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import Upload from '../Upload.svelte';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	const state = $state({ ...props });
	cmp = mount(Upload, {
		target: document.body,
		props: {
			hint: 'JPG or PNG, up to 2 MB',
			emptyLabel: 'Upload image',
			editLabel: 'Edit',
			editAriaLabel: 'Edit image',
			chooseAnotherLabel: 'Choose another',
			removeLabel: 'Remove',
			progressLabel: 'Uploading',
			rejectedText: 'That file is not accepted',
			accept: 'image/jpeg,image/png',
			maxBytes: 2_000_000,
			...props,
			get image() {
				return state.image as string | undefined;
			},
			get progress() {
				return state.progress as number | undefined;
			},
			get error() {
				return state.error as string | undefined;
			}
		} as never
	});
	return state;
}

const box = () => document.querySelector<HTMLElement>('.t-upload')!;
const picker = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;
const help = () => document.querySelector<HTMLElement>('.t-help')!;
function pick(file: File) {
	Object.defineProperty(picker(), 'files', { value: [file], configurable: true });
	picker().dispatchEvent(new Event('change', { bubbles: true }));
	flushSync();
}
const file = (type: string, size = 1000) => new File([new Uint8Array(size)], 'a', { type });

describe('Upload', () => {
	it('empty: says what to do and the help says the accepted types and size', () => {
		render();
		expect(box().textContent).toContain('Upload image');
		expect(help().textContent).toContain('JPG or PNG, up to 2 MB');
		expect(box().getAttribute('aria-describedby')).toBe(help().id);
		expect(picker().accept).toBe('image/jpeg,image/png');
	});

	it('empty: a tap opens the file picker', () => {
		render();
		const click = vi.spyOn(picker(), 'click');
		box().click();
		expect(click).toHaveBeenCalled();
	});

	it('hands the product an accepted file', () => {
		const onselect = vi.fn();
		render({ onselect });
		const f = file('image/png');
		pick(f);
		expect(onselect).toHaveBeenCalledWith(f);
		expect(document.querySelector('.is-error')).toBeNull();
	});

	it('rejects a file of another type: error in the help and Choose another in the box', () => {
		const onselect = vi.fn();
		render({ onselect });
		pick(file('application/pdf'));
		expect(onselect).not.toHaveBeenCalled();
		expect(help().classList.contains('t-help--error')).toBe(true);
		expect(help().textContent).toContain('That file is not accepted');
		expect(box().classList.contains('is-error')).toBe(true);
		expect(box().textContent).toContain('Choose another');
	});

	it('rejects a file that is too big', () => {
		const onselect = vi.fn();
		render({ onselect });
		pick(file('image/png', 3_000_000));
		expect(onselect).not.toHaveBeenCalled();
		expect(box().textContent).toContain('Choose another');
	});

	it('shows the progress with the bar while it uploads', () => {
		render({ image: 'a.jpg', progress: 40 });
		const bar = document.querySelector<HTMLElement>('.t-upload .bar')!;
		expect(bar.querySelector('i')!.style.width).toBe('40%');
		expect(box().classList.contains('is-busy')).toBe(true);
		const pb = document.querySelector('[role="progressbar"]')!;
		expect(pb.getAttribute('aria-valuenow')).toBe('40');
		expect(pb.getAttribute('aria-label')).toBe('Uploading');
	});

	it('goes back to how it was when the upload fails, with the error and Choose another', () => {
		const s = render({ image: 'a.jpg', progress: 50 });
		s.progress = undefined;
		s.error = 'The upload failed';
		flushSync();
		expect(document.querySelector('.bar')).toBeNull();
		expect(document.querySelector('img')!.getAttribute('src')).toBe('a.jpg');
		expect(help().textContent).toContain('The upload failed');
		expect(help().classList.contains('t-help--error')).toBe(true);
		document.querySelector<HTMLElement>('button.t-upload')!.click();
		flushSync();
		expect(document.body.textContent).toContain('Choose another');
	});

	it('draws its error with the cross of what failed, in the box and beside the help, not with the mark of a warning', async () => {
		const { STATUS_SYMBOLS } = await import('../../shared/status');
		render({ error: 'The upload failed' });
		const drawn = [box(), help()].map((one) => one.querySelector('svg.t-ico path')!.getAttribute('d'));
		expect(drawn).toEqual(Array(2).fill(STATUS_SYMBOLS.failed.shapes[0].d));
	});

	it('an empty box that failed offers Choose another', () => {
		render({ error: 'The upload failed' });
		expect(box().classList.contains('is-error')).toBe(true);
		expect(box().textContent).toContain('Choose another');
	});

	it('filled: the box says Edit on hover or focus and opens a menu with Choose another and Remove', () => {
		const onremove = vi.fn();
		render({ image: 'a.jpg', onremove });
		const ov = document.querySelector('.t-upload-ov')!;
		expect(ov.textContent).toContain('Edit');
		expect(ov.getAttribute('aria-hidden')).toBe('true');
		const trigger = document.querySelector<HTMLElement>('button.t-upload')!;
		expect(trigger.getAttribute('aria-label')).toBe('Edit image');
		trigger.click();
		flushSync();
		const items = [...document.querySelectorAll('[role="menuitem"]')];
		expect(items.map((i) => i.textContent)).toEqual(['Choose another', 'Remove']);
		(items[1] as HTMLElement).click();
		flushSync();
		expect(onremove).toHaveBeenCalled();
	});

	it('filled with no way to remove it: its menu offers only Choose another', () => {
		render({ image: 'a.jpg' });
		document.querySelector<HTMLElement>('button.t-upload')!.click();
		flushSync();
		expect([...document.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent)).toEqual(['Choose another']);
	});

	it('filled: Choose another opens the file picker', () => {
		render({ image: 'a.jpg' });
		const click = vi.spyOn(picker(), 'click');
		document.querySelector<HTMLElement>('button.t-upload')!.click();
		flushSync();
		(document.querySelector('[role="menuitem"]') as HTMLElement).click();
		flushSync();
		expect(click).toHaveBeenCalled();
	});

	it('crops the image with the stylesheet: no cropper, just the img classes', () => {
		render({ image: 'a.jpg' });
		const img = document.querySelector('img')!;
		expect(img.className).toBe('img t-img');
		expect(img.getAttribute('alt')).toBe('');
	});
});

describe('Upload round', () => {
	const PHOTO_ICON = 'M440-440ZM120-120q-33';

	it('is the same box with t-upload--round in every state', () => {
		const state = render({ round: true });
		expect(box().classList.contains('t-upload--round')).toBe(true);
		state.error = 'Failed';
		flushSync();
		expect(box().classList.contains('t-upload--round')).toBe(true);
		state.error = '';
		state.image = 'a.jpg';
		flushSync();
		expect(box().classList.contains('t-upload--round')).toBe(true);
		state.progress = 40;
		flushSync();
		expect(box().classList.contains('t-upload--round')).toBe(true);
		expect(box().classList.contains('is-busy')).toBe(true);
	});

	it('stays square when it is not round', () => {
		render({});
		expect(box().classList.contains('t-upload--round')).toBe(false);
	});

	it('empty: carries the add_a_photo icon and the product text', () => {
		render({ round: true, emptyLabel: 'Subir foto' });
		expect(box().querySelector('path')!.getAttribute('d')!.startsWith(PHOTO_ICON)).toBe(true);
		expect(box().textContent).toBe('Subir foto');
	});

	it('failed: offers the retry text of the product, or Choose another without it', () => {
		const state = render({ round: true, retryLabel: 'Reintentar', error: 'Failed' });
		expect(box().textContent).toBe('Reintentar');
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ round: true, error: 'Failed' });
		expect(box().textContent).toBe('Choose another');
		void state;
	});

	it('filled: opens its menu centered under the photo', () => {
		render({ round: true, image: 'a.jpg' });
		expect(document.querySelector('.t-upload-wrap--center')).not.toBeNull();
	});

	it('draws no help when it is round and the product gives none', () => {
		render({ round: true, hint: undefined });
		expect(document.querySelector('.t-help')).toBeNull();
		expect(box().hasAttribute('aria-describedby')).toBe(false);
	});

	it('draws the help when the product gives one, round or not', () => {
		render({ round: true, hint: 'Se ve en círculo' });
		expect(help().textContent).toBe('Se ve en círculo');
		unmount(cmp!);
		document.body.innerHTML = '';
		render({});
		expect(help().textContent).toBe('JPG or PNG, up to 2 MB');
	});

	it('still says what failed without a hint', () => {
		render({ round: true, hint: undefined, error: 'Failed' });
		expect(help().textContent).toBe('Failed');
		expect(box().getAttribute('aria-describedby')).toBe(help().id);
	});

	it('disabled in a form: its field cannot be chosen, and the help says why', () => {
		render({ name: 'foto', image: 'a.jpg', disabled: true, disabledReason: 'It changes when the dish is back' });
		const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
		const help = document.querySelector('.t-help')!;
		expect(input.disabled).toBe(true);
		expect(help.textContent?.trim()).toBe('It changes when the dish is back');
		expect(input.getAttribute('aria-describedby')).toBe(help.id);
		expect(document.querySelector('.t-upload')!.classList).toContain('is-disabled');
		expect(document.querySelector('.t-upload-cam')).toBeNull();
	});

	it('uploading in a form: its field opens no picker, from its label or the keyboard', () => {
		render({ name: 'foto', label: 'Photo', progress: 40 });
		const tap = new MouseEvent('click', { bubbles: true, cancelable: true });
		picker().dispatchEvent(tap);
		expect(tap.defaultPrevented).toBe(true);
	});
});

describe('Upload in a form with an error', () => {
	it('marks its file field invalid, so a sheet the server sent back with the error gives it the focus', () => {
		const state = render({ name: 'foto', label: 'Foto', error: 'La foto no se pudo guardar' });
		expect(picker().getAttribute('aria-invalid')).toBe('true');
		state.error = '';
		flushSync();
		expect(picker().hasAttribute('aria-invalid')).toBe(false);
	});

	it('does not mark a file it rejected itself: that file does not travel, so it cannot make a save look rejected', () => {
		render({ name: 'foto', label: 'Foto' });
		pick(file('image/gif'));
		expect(help().classList.contains('t-help--error')).toBe(true);
		expect(picker().hasAttribute('aria-invalid')).toBe(false);
	});
});

describe('Upload of a large main photo', () => {
	it('draws the large upload as its own square box, centered, empty and with a photo', () => {
		render({ large: true });
		expect(document.querySelector('.t-upload-wrap--center .t-upload.t-upload--large')).not.toBeNull();
		expect(document.querySelector('.t-help')!.classList.contains('t-help--center')).toBe(true);
		unmount(cmp!);
		cmp = undefined;
		document.body.innerHTML = '';
		render({ large: true, image: 'data:image/png;base64,AA' });
		expect(document.querySelector('.t-upload-wrap--center .t-upload.t-upload--large > .img')).not.toBeNull();
	});

	it('opens the same menu, shows the same bar and the same errors as the upload of today', () => {
		const onremove = vi.fn();
		const s = render({ large: true, image: 'a.jpg', onremove });
		document.querySelector<HTMLElement>('button.t-upload.t-upload--large')!.click();
		flushSync();
		const items = [...document.querySelectorAll('[role="menuitem"]')];
		expect(items.map((i) => i.textContent)).toEqual(['Choose another', 'Remove']);
		(items[1] as HTMLElement).click();
		flushSync();
		expect(onremove).toHaveBeenCalled();
		s.progress = 40;
		flushSync();
		expect(document.querySelector<HTMLElement>('.t-upload--large .bar i')!.style.width).toBe('40%');
		expect(document.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('40');
		s.progress = undefined;
		s.error = 'The upload failed';
		flushSync();
		expect(help().textContent).toContain('The upload failed');
		expect(help().classList.contains('t-help--error')).toBe(true);
		unmount(cmp!);
		cmp = undefined;
		document.body.innerHTML = '';
		render({ large: true, error: 'The upload failed' });
		expect(document.querySelector('.t-upload--large')!.classList.contains('is-error')).toBe(true);
		expect(document.querySelector('.t-upload--large')!.textContent).toContain('Choose another');
	});
});

describe('Upload with a photo changed in a page of the product', () => {
	it('is a link to that page: a tap opens it, also without JavaScript, with no menu', () => {
		render({ image: 'a.jpg', href: '/logo' });
		const link = document.querySelector<HTMLAnchorElement>('a.t-upload')!;
		expect(link.getAttribute('href')).toBe('/logo');
		expect(document.querySelector('button.t-upload')).toBeNull();
		expect(document.querySelector('[aria-haspopup]')).toBeNull();
		link.click();
		flushSync();
		expect(document.querySelector('[role="menu"], [role="menuitem"]')).toBeNull();
	});

	it('looks as the upload with a photo of today and says it can be changed', () => {
		render({ image: 'a.jpg', href: '/logo' });
		const link = document.querySelector<HTMLAnchorElement>('a.t-upload')!;
		expect(link.getAttribute('aria-label')).toBe('Edit image');
		expect(link.querySelector('img.img.t-img')!.getAttribute('src')).toBe('a.jpg');
		const ov = link.querySelector('.t-upload-ov')!;
		expect(ov.textContent).toContain('Edit');
		expect(ov.getAttribute('aria-hidden')).toBe('true');
	});

	it('keeps the shape of a round and of a large upload', () => {
		render({ image: 'a.jpg', href: '/logo', round: true });
		expect(document.querySelector('a.t-upload.t-upload--round')).not.toBeNull();
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ image: 'a.jpg', href: '/logo', large: true });
		expect(document.querySelector('a.t-upload.t-upload--large')).not.toBeNull();
	});

	it('empty, it still opens the file picker: the page is for changing a photo already uploaded', () => {
		render({ href: '/logo' });
		expect(document.querySelector('a.t-upload')).toBeNull();
		const click = vi.spyOn(picker(), 'click');
		box().click();
		flushSync();
		expect(click).toHaveBeenCalled();
	});
});


describe('Upload empty, named for a screen reader apart from what it shows', () => {
	it('names its box with what it adds and still shows only Agregar', () => {
		render({ emptyLabel: 'Agregar', emptyAriaLabel: 'Agregar logotipo' });
		const box = document.querySelector<HTMLButtonElement>('button.t-upload')!;
		expect(box.getAttribute('aria-label')).toBe('Agregar logotipo');
		expect(box.textContent!.trim()).toBe('Agregar');
	});

	it('names its file field with the same words when it sends its photo in a form', () => {
		render({ name: 'logo', emptyLabel: 'Agregar', emptyAriaLabel: 'Agregar logotipo' });
		expect(document.querySelector('input[type="file"]')!.getAttribute('aria-label')).toBe('Agregar logotipo');
		expect(document.querySelector('label.t-upload')!.textContent!.trim()).toBe('Agregar');
	});

	it('is named by what it shows when the product gives no name for the reader, as before', () => {
		render({ emptyLabel: 'Agregar' });
		expect(document.querySelector('button.t-upload')!.hasAttribute('aria-label')).toBe(false);
		cmp && unmount(cmp);
		cmp = undefined;
		document.body.innerHTML = '';
		render({ name: 'logo', emptyLabel: 'Agregar' });
		expect(document.querySelector('input[type="file"]')!.hasAttribute('aria-label')).toBe(false);
	});
});
