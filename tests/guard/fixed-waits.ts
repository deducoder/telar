import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';

/** The waits there already were, by file, each one as its line is written: a line that moves is still the same wait. */
export type Waits = Record<string, string[]>;
type Wait = { line: number; text: string };

export const LIST = 'tests/guard/fixed-waits.json';
const FOLDERS = ['components', 'styles', 'tokens', 'tests', 'check', 'testing'];
const INSTEAD =
	'Wait for the result instead: expect.poll, page.waitForFunction, locator.waitFor or vi.waitFor; for a movement, set the currentTime of its animation. If the test checks the time itself, say why: // fixed wait: <reason>';
/** What lets a wait in: a comment in its line, or in the one above, with a reason after the colon. */
const REASON = /\/\/ fixed wait: *\S/;

/** A test, or what helps one. The files of this rule are not: they write waits as examples. Nor is the code of the manual, which lives in tests/playground. */
function isTest(path: string): boolean {
	if (!/\.[jt]s$/.test(path) || path.startsWith('tests/guard/fixed-waits')) return false;
	return /\.test\.[jt]s$/.test(path) || (/(^|\/)tests\//.test(path) && !path.startsWith('tests/playground/'));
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
export function waitsIn(root: string): Record<string, Wait[]> {
	const paths = FOLDERS.filter((folder) => existsSync(join(root, folder))).flatMap((folder) =>
		readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' }).map((name) => `${folder}/${name.split(sep).join('/')}`)
	);
	const found = paths.filter((path) => isTest(path) && !path.includes('node_modules/')).sort();
	return Object.fromEntries(found.map((path) => [path, waitsOf(readFileSync(join(root, path), 'utf8'))] as const).filter(([, waits]) => waits.length));
}

export const listed = (root: string): Waits => JSON.parse(readFileSync(join(root, LIST), 'utf8'));

const count = (texts: string[], text: string) => texts.filter((one) => one === text).length;

/** The waits of a fixed time that are not in the list, each one with its place and what to use instead. */
export function fixedWaits(root: string): string[] {
	const list = listed(root);
	return Object.entries(waitsIn(root)).flatMap(([path, waits]) => {
		const texts = waits.map((wait) => wait.text);
		const added = [...new Set(texts)].filter((text) => count(texts, text) > count(list[path] ?? [], text));
		return added.map((text) => {
			const places = [...new Set(waits.filter((wait) => wait.text === text).map((wait) => wait.line))];
			return `${path}:${places.join(', ')} waits a fixed time: ${text}\n${INSTEAD}`;
		});
	});
}

/** The waits of the list that no test writes any more: they leave it, so nobody can write them again. */
export function leftover(root: string): string[] {
	const now = waitsIn(root);
	return Object.entries(listed(root)).flatMap(([path, texts]) => {
		const written = (now[path] ?? []).map((wait) => wait.text);
		return [...new Set(texts)].filter((text) => count(texts, text) > count(written, text)).map((text) => `Remove from ${LIST}, in ${path}: ${text}`);
	});
}

/** What a list has that the one before did not. It is counted over every file, so a wait can go with its test to another one. */
export function grown(now: Waits, before: Waits | undefined): string[] {
	if (!before) return [];
	const had = Object.values(before).flat();
	const has = Object.values(now).flat();
	return [...new Set(has)].filter((text) => count(has, text) > count(had, text)).map((text) => `${LIST} can only get shorter, and it takes one more: ${text}`);
}

/** The list as develop had it where this branch left it. There is none without develop, as in the Deploy workflow, or before the list existed. */
export function listedInDevelop(root: string): Waits | undefined {
	const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
	try {
		return JSON.parse(git('show', `${git('merge-base', 'HEAD', 'develop')}:${LIST}`));
	} catch {
		return undefined;
	}
}
