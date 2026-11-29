#!/usr/bin/env node
// `npx telar-check src tests`: what the code of a product has to change for the version of Telar it has installed. It only
// reads. It ends with 0 when there is nothing to change, 1 when there is and 2 when it could not check, so a CI stops.
import { existsSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadNames } from './names.js';
import { scan } from './scan.js';

async function main(paths) {
	if (!paths.length) throw new Error('tell it what to check, as in `npx telar-check src`');
	const missing = paths.find((path) => !existsSync(path));
	if (missing !== undefined) throw new Error(`${missing} does not exist`);
	const { uses, unreadable } = await scan(paths.map((path) => resolve(path)), loadNames(fileURLToPath(new URL('../', import.meta.url))));
	const shown = (file) => relative(process.cwd(), file);
	for (const { file, line, name, reason } of uses) console.log(`${shown(file)}:${line}  ${name} ${reason}`);
	if (uses.length) console.log(`telar-check: ${uses.length} ${uses.length === 1 ? 'thing' : 'things'} to change.`);
	for (const { file, why } of unreadable) console.error(`telar-check: could not read ${shown(file)}: ${why}`);
	if (unreadable.length) return 2;
	if (!uses.length) console.log('telar-check: nothing to change.');
	return uses.length ? 1 : 0;
}

try {
	// Not `process.exit`: what is still being written to a pipe would be lost
	process.exitCode = await main(process.argv.slice(2));
} catch (error) {
	console.error(`telar-check: ${error.message}`);
	process.exitCode = 2;
}
