import type { FixturePage } from './harness';

/** A file as Playwright gives it to a field. */
export interface Picked {
	name: string;
	mimeType: string;
	buffer: Buffer;
}

/** A drawn picture, of one color. */
export const picture = (name: string, color = '#d9c3a5', size = 120): Picked => ({
	name,
	mimeType: 'image/svg+xml',
	buffer: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${color}"/></svg>`)
});

/** A file of a type and a weight. */
export const file = (name: string, mimeType: string, bytes = 1000): Picked => ({ name, mimeType, buffer: Buffer.alloc(bytes) });

/** Chooses files with the control that a person touches: they go in as they do from the picker of the system. */
export async function choose(page: FixturePage, touched: string, files: Picked[]): Promise<void> {
	const [chooser] = await Promise.all([page.raw.waitForEvent('filechooser'), page.raw.click(touched)]);
	await chooser.setFiles(files);
}
