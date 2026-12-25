import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { apiOf } from './api';
import { declared } from './declared';
import { changelogFile, filesIn, sectionsOfManual } from './sections';

const here = fileURLToPath(new URL('.', import.meta.url));
const pagesDir = join(here, 'pages');
const piecesDir = join(here, '..', 'pieces');
const docsDir = join(here, 'docs');
const foundationsDir = join(here, 'foundations');
const id = 'virtual:manual-facts';
const packageFile = join(here, '..', '..', '..', 'package.json');

/**
 * `virtual:manual-facts`: what every page and every piece declares (`page`, `piece`) and the sections of every page, in one module. The manual needs the facts of all of
 * them to draw its menu and its boards, and importing each file would make the tab ask for the file and for everything it draws: hundreds
 * of requests on every address, which a tab that opens page after page runs out of. Reading them here, on the server, costs one. The version
 * of the package goes with them, so the manual does not ask for the whole `package.json` to show one field.
 *
 * `components/<Name>/README.md?api`: what the README of a component says of its props, its snippets and its events, already as the tables
 * the manual draws.
 */
export function manualFacts(): Plugin {
	const read = (dir: string, name: string) => Object.fromEntries(filesIn(dir).map((file) => [file.slice(0, -'.svelte'.length), declared(readFileSync(join(dir, file), 'utf8'), name, file)]));
	return {
		name: 'telar-manual-facts',
		resolveId: (source) => (source === id ? `\0${id}` : undefined),
		load(loaded) {
			if (loaded.endsWith('/README.md?api')) return `export default ${JSON.stringify(apiOf(readFileSync(loaded.slice(0, -'?api'.length), 'utf8')))};`;
			if (loaded !== `\0${id}`) return undefined;
			return `export const pages = ${JSON.stringify(read(pagesDir, 'page'))};\nexport const pieces = ${JSON.stringify(read(piecesDir, 'piece'))};\nexport const sections = ${JSON.stringify(sectionsOfManual())};\nexport const version = ${JSON.stringify(JSON.parse(readFileSync(packageFile, 'utf8')).version)};`;
		},
		// A page or a piece that is written, changed or removed while the server runs shows in the manual without restarting it
		configureServer(server) {
			const stale = (file: string) => {
				// What the facts read: the pages, the pieces, the data of the pages of components (not their examples) and the pieces of
				// the foundations, which write headings of a page
				const drawn = file.endsWith('.svelte') && [pagesDir, piecesDir, foundationsDir].some((dir) => file.startsWith(dir));
				if (!drawn && !(dirname(file) === docsDir && file.endsWith('.ts')) && file !== changelogFile && file !== packageFile) return;
				const module = server.moduleGraph.getModuleById(`\0${id}`);
				if (module) server.moduleGraph.invalidateModule(module);
				server.ws.send({ type: 'full-reload' });
			};
			server.watcher.add([changelogFile, packageFile]);
			server.watcher.on('add', stale).on('change', stale).on('unlink', stale);
		}
	};
}
