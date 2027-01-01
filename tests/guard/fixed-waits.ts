import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';

type Wait = { line: number; text: string };

const FOLDERS = ['components', 'styles', 'tokens', 'tests', 'check', 'testing'];
const INSTEAD =
	'Wait for the result instead: expect.poll, page.waitForFunction, locator.waitFor or vi.waitFor; for a movement, set the currentTime of its animation. If the test checks the time itself, say why: // fixed wait: <reason>';
/** What lets a wait in: a comment in its line, or in the one above, with a reason after the colon. */
const REASON = /\/\/ fixed wait: *\S/;

/** A test, or what helps one, the pages it opens too. The files of this rule are not: they write waits as examples. Nor is what a person tries: the code of the manual, in tests/playground, and the screens of tests/browser/scenarios. */
function isTest(path: string): boolean {
	if (!/\.([jt]s|svelte)$/.test(path) || path.startsWith('tests/guard/fixed-waits')) return false;
	return /\.test\.[jt]s$/.test(path) || (/(^|\/)tests\//.test(path) && !path.startsWith('tests/playground/') && !/^tests\/browser\/scenarios\/.*\.svelte$/.test(path));
}

/** Where what opens at `at` ends: a comment, a string, or a template with the values inside it. Anything else ends where it is. */
function skip(source: string, at: number): number {
	const open = source[at];
	const close = source.startsWith('//', at) ? '\n' : source.startsWith('/*', at) ? '*/' : '';
	if (close) {
		const end = source.indexOf(close, at + 2);
		return end < 0 ? source.length : end + close.length - 1;
	}
	if (!'"\'`'.includes(open)) return at;
	for (let end = at + 1; end < source.length; end++) {
		if (source[end] === '\\') end++;
		else if (source[end] === open || (open !== '`' && source[end] === '\n')) return end;
		else if (open === '`' && source.startsWith('${', end)) {
			let depth = 0;
			for (end++; end < source.length; end++) {
				end = skip(source, end);
				if (source[end] === '{') depth++;
				else if (source[end] === '}' && --depth === 0) break;
			}
		}
	}
	return source.length;
}

/** What a call is given, from its opening parenthesis: a comma or a parenthesis inside a string, or inside another call, does not count, and a comment is left out. */
function argumentsAt(source: string, open: number): string[] {
	const found = [''];
	let depth = 0;
	for (let at = open; at < source.length; at++) {
		const end = skip(source, at);
		const char = source[at];
		if (end === at && ')]}'.includes(char) && --depth === 0) break;
		if (char === ',' && depth === 1) found.push('');
		else if (at > open && !(char === '/' && end > at)) found[found.length - 1] += source.slice(at, end + 1);
		if (end === at && '([{'.includes(char)) depth++;
		at = end;
	}
	return found.map((one) => one.trim()).filter(Boolean);
}

/** A timer waits when it is given a time: after its function, or first in the timers of Node. With none, or with 0, it only lets the turn end. */
function hasTime([first, second]: string[], ofNode: boolean): boolean {
	const time = ofNode || /^[\d_]+$/.test(first ?? '') ? first : second;
	return time !== undefined && time !== '0';
}

/** Every wait of a fixed time a source writes without saying its reason. It is read as text, because some go inside a string that the page runs. */
function waitsOf(source: string): Wait[] {
	const lines = source.split('\n');
	const ofNode = /from ['"](node:)?timers\/promises['"]/.test(source);
	return [...source.matchAll(/\b(waitForTimeout|setTimeout)\(/g)].flatMap((match) => {
		const before = source.slice(0, match.index).split('\n');
		const inComment = /^\s*(\/\/|\/\*|\*)|\s\/\/\s/.test(before.at(-1)!);
		if (inComment || (match[1] === 'setTimeout' && !hasTime(argumentsAt(source, match.index + match[0].length - 1), ofNode))) return [];
		const above = lines[before.length - 2]?.trim() ?? '';
		if (REASON.test(lines[before.length - 1]) || (above.startsWith('//') && REASON.test(above))) return [];
		return [{ line: before.length, text: lines[before.length - 1].trim() }];
	});
}

/** The waits of every test under `root`, by file. */
function waitsIn(root: string): Record<string, Wait[]> {
	const paths = FOLDERS.filter((folder) => existsSync(join(root, folder))).flatMap((folder) =>
		readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' }).map((name) => `${folder}/${name.split(sep).join('/')}`)
	);
	const found = paths.filter((path) => isTest(path) && !path.includes('node_modules/')).sort();
	return Object.fromEntries(found.map((path) => [path, waitsOf(readFileSync(join(root, path), 'utf8'))] as const).filter(([, waits]) => waits.length));
}

/** The waits of a fixed time that do not say their reason, each one with its place and what to use instead. */
export function fixedWaits(root: string): string[] {
	return Object.entries(waitsIn(root)).flatMap(([path, waits]) =>
		[...new Set(waits.map((wait) => wait.text))].map((text) => {
			const places = [...new Set(waits.filter((wait) => wait.text === text).map((wait) => wait.line))];
			return `${path}:${places.join(', ')} waits a fixed time: ${text}\n${INSTEAD}`;
		})
	);
}
