import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { declared } from './declared';
import { sectionsOfManual } from './sections';

const here = fileURLToPath(new URL('.', import.meta.url));
const pagesDir = join(here, 'pages');
const piecesDir = join(here, '..', 'pieces');
const docsDir = join(here, 'docs');
const id = 'virtual:manual-facts';

/** The `.svelte` files under `dir`, as paths relative to it. */
const filesIn = (dir: string, inside = ''): string[] =>
	readdirSync(join(dir, inside), { withFileTypes: true }).flatMap((entry) =>
		entry.isDirectory() ? filesIn(dir, join(inside, entry.name)) : entry.name.endsWith('.svelte') ? [join(inside, entry.name)] : []
	);

/**
 * `virtual:manual-facts`: what every page and every piece declares (`page`, `piece`) and the sections of every page, in one module. The manual needs the facts of all of
 * them to draw its menu and its boards, and importing each file would make the tab ask for the file and for everything it draws: hundreds
 * of requests on every address, which a tab that opens page after page runs out of. Reading them here, on the server, costs one.
 */
export function manualFacts(): Plugin {
	const read = (dir: string, name: string) => Object.fromEntries(filesIn(dir).map((file) => [file.slice(0, -'.svelte'.length), declared(readFileSync(join(dir, file), 'utf8'), name, file)]));
	return {
		name: 'telar-manual-facts',
		resolveId: (source) => (source === id ? `\0${id}` : undefined),
		load(loaded) {
			if (loaded !== `\0${id}`) return undefined;
			return `export const pages = ${JSON.stringify(read(pagesDir, 'page'))};\nexport const pieces = ${JSON.stringify(read(piecesDir, 'piece'))};\nexport const sections = ${JSON.stringify(sectionsOfManual())};`;
		},
		// A page or a piece that is written, changed or removed while the server runs shows in the manual without restarting it
		configureServer(server) {
			const stale = (file: string) => {
				if (!(file.endsWith('.svelte') && (file.startsWith(pagesDir) || file.startsWith(piecesDir))) && !file.startsWith(docsDir)) return;
				const module = server.moduleGraph.getModuleById(`\0${id}`);
				if (module) server.moduleGraph.invalidateModule(module);
				server.ws.send({ type: 'full-reload' });
			};
			server.watcher.on('add', stale).on('change', stale).on('unlink', stale);
		}
	};
}
