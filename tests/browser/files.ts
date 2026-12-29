import { statSync } from 'node:fs';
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

/** Files that a person drags from the system and does not drop yet. */
export interface Drag {
	/** Over an element of the page. */
	over(selector: string): Promise<void>;
	/** Away from what it was over, to where the page has nothing. */
	leave(): Promise<void>;
	drop(): Promise<void>;
}

/** Drags files of the disk over the page. Chromium receives them as from the system; WebKit cannot be sent them, so its page hears the same events with the same files. */
export async function drag(page: FixturePage, paths: string[]): Promise<Drag> {
	const middle = async (selector: string) => {
		const box = (await page.raw.locator(selector).first().boundingBox())!;
		return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
	};
	if (page.engine === 'chromium') {
		const system = await page.raw.context().newCDPSession(page.raw);
		const data = { items: [], files: paths, dragOperationsMask: 1 };
		let at = { x: 0, y: 0 };
		const send = (type: 'dragEnter' | 'dragOver' | 'drop') => system.send('Input.dispatchDragEvent', { type, ...at, data });
		return {
			async over(selector) {
				at = await middle(selector);
				await send('dragEnter');
				await send('dragOver');
			},
			async leave() {
				const { width, height } = page.raw.viewportSize()!;
				at = { x: width - 2, y: height - 2 };
				await send('dragOver');
			},
			async drop() {
				await send('drop');
			}
		};
	}
	const files = paths.map((path) => ({ name: path.split('/').pop()!, size: statSync(path).size, type: path.endsWith('.pdf') ? 'application/pdf' : path.endsWith('.svg') ? 'image/svg+xml' : '' }));
	let at = 'body';
	const send = (type: string) =>
		page.raw.evaluate(
			([selector, type, files]) => {
				const dataTransfer = new DataTransfer();
				for (const { name, size, type } of files) dataTransfer.items.add(new File([new Uint8Array(size)], name, { type }));
				document.querySelector(selector)!.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
			},
			[at, type, files] as const
		);
	return {
		async over(selector) {
			at = selector;
			await send('dragenter');
			await send('dragover');
		},
		leave: () => send('dragleave'),
		drop: () => send('drop')
	};
}
