// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compile } from 'svelte/compiler';
import { flushSync, hydrate, unmount } from 'svelte';
import { render } from 'svelte/server';
import LinkSelector from '../LinkSelector.svelte';

// Under jsdom the address of this module is not a file: the tests run from the root of the repository
const here = join(process.cwd(), 'components', 'LinkSelector', 'tests');
const links = [
	{ href: '/summary', label: 'Summary' },
	{ href: '/activity', label: 'Activity' },
	{ href: '/settings', label: 'Settings' }
];
const KEY = 'telar:link-selector';
let cmp: ReturnType<typeof hydrate> | undefined;
let built: string | undefined;

afterEach(() => {
	vi.useRealTimers();
	if (cmp) unmount(cmp);
	cmp = undefined;
	if (built) rmSync(built, { force: true });
	built = undefined;
	document.body.innerHTML = '';
	sessionStorage.clear();
});

/** The selector as the server of a product draws it: the same source, compiled for the server. */
async function drawnByServer(props: Record<string, unknown>) {
	const source = readFileSync(join(here, '..', 'LinkSelector.svelte'), 'utf8');
	const { js } = compile(source, { generate: 'server', filename: 'LinkSelector.svelte' });
	built = join(here, `.server-${process.pid}-${Date.now()}.js`);
	writeFileSync(built, js.code.replace(/(['"])\.\.\//g, '$1../../'));
	const server = await import(/* @vite-ignore */ built);
	return render(server.default, { props: props as never }).body;
}

describe('a link selector drawn by the server', () => {
	// A full load that the server draws already shows the indicator on the marked link: it stays there, and the choice of the page
	// before is used up, so it does not slide back from it
	it('keeps the indicator in its place when it hydrates, and drops the choice of the page before', async () => {
		const props = { label: 'Sections', links, current: 2 };
		document.body.innerHTML = await drawnByServer(props);
		sessionStorage.setItem(KEY, JSON.stringify({ links: links.map((link) => link.href).join('\n'), from: 0, at: Date.now() }));
		vi.useFakeTimers();
		const seen: string[] = [];
		const seg = document.querySelector<HTMLElement>('.t-seg')!;
		const watch = new MutationObserver(() => seen.push(seg.style.getPropertyValue('--shown')));
		watch.observe(seg, { attributes: true, attributeFilter: ['style'] });
		cmp = hydrate(LinkSelector, { target: document.body, props });
		flushSync();
		// The indicator of a page that is opened moves two frames after it is made: a second of the clock of the page, with its frames
		await vi.advanceTimersByTimeAsync(1000);
		flushSync();
		await Promise.resolve();
		watch.disconnect();
		expect(seen.filter((shown) => shown !== '2')).toEqual([]);
		expect(document.querySelector('.t-seg')!.getAttribute('style')).toContain('--shown:2');
		expect(sessionStorage.getItem(KEY)).toBeNull();
	});
});
