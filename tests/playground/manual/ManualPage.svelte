<script lang="ts">
	import { tick, type Component } from 'svelte';
	import ComponentPage from './ComponentPage.svelte';
	import ManualFrame from './ManualFrame.svelte';
	import { pages, type ManualPage } from './pages';
	import type { LoadedDocs } from './documents';
	import { openPage, type OpenPage } from './open';
	import { address, home, renamedSections } from './routes';
	import { PAGE_TITLE } from './ManualFrame.svelte';

	/** The page the address names, already loaded: `main.ts` waits for it before it says the page is ready. */
	let props: { path: string; page: ManualPage | undefined; body: Component | undefined; docs?: LoadedDocs; version: string } = $props();
	const version = props.version;

	// The page that is open: a link of the manual changes it in place, and the bar, the menu and their place stay as they are
	let shown = $state<OpenPage>({ path: props.path, page: props.page, body: props.body, docs: props.docs });
	const { path, page, body: Body, docs } = $derived(shown);

	// The tab says the page that is open: its title and Telar, and only Telar on the start, which is Telar's own page
	$effect(() => {
		document.title = page?.path === home ? 'Telar' : `${page?.title ?? 'Not found'} · Telar`;
	});

	/** Writes the address of a section that changed its name as it is now, before anything looks for the section it names. */
	function rename() {
		const now = renamedSections[new URL(location.href).searchParams.get('doc') ?? home]?.[location.hash];
		if (now) history.replaceState(history.state, '', location.pathname + location.search + now);
	}
	// At once: the bar of the sections goes to the one of the address as soon as it has read the page
	rename();

	/** The levels of a page: its group, which has no page of its own and leads to its first one, and the page. */
	const levelsOf = (one: ManualPage, view?: 'light' | 'dark') => [
		{ label: one.group, href: address(pages.find((other) => other.group === one.group)!.path, view) },
		{ label: one.title, href: address(one.path, view) }
	];

	/** The path of a link that opens a page of the manual here, or nothing when the browser opens it as it would. */
	function pathOf(event: MouseEvent): string | undefined {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		const link = (event.target as Element | null)?.closest?.('a[href]');
		if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
		const to = new URL(link.href);
		const doc = to.searchParams.get('doc');
		if (to.origin !== location.origin || to.pathname !== location.pathname || doc === null) return;
		return doc;
	}

	/** The section a `#hash` names, if it names one; a hash that is not well written names none. */
	function sectionOf(hash: string): HTMLElement | null {
		if (hash.length < 2) return null;
		try {
			return document.getElementById(decodeURIComponent(hash.slice(1)));
		} catch {
			return null;
		}
	}

	/** Where a page starts: at the section its address names, or at its top. */
	function place(hash: string) {
		const section = sectionOf(hash);
		if (section) section.scrollIntoView();
		else scrollTo(0, 0);
	}
	const frame = () => new Promise((done) => requestAnimationFrame(done));

	// The last page asked for: a page that arrives after another was chosen is not shown
	let asked = '';
	/**
	 * Opens a page here. The address changes last, once the page is drawn and in its place, so the two never say different things;
	 * the frame before lets a layer that closes (the sheet, the search) give the page its scroll back first.
	 */
	async function open(doc: string, href: string) {
		asked = href;
		const to = new URL(href);
		// The same page, at another section: it is not loaded again
		let next: OpenPage | undefined;
		try {
			next = to.search === location.search ? undefined : await openPage(doc);
		} catch {
			// The page could not be loaded here (a file of a version that is gone, no network): the browser opens it itself
			if (asked === href) location.href = href;
			return;
		}
		if (asked !== href) return;
		if (next) shown = next;
		await tick();
		await frame();
		if (asked !== href) return;
		// The page left keeps where it was, for Back to bring it there
		history.replaceState({ ...history.state, y: scrollY }, '');
		place(to.hash);
		if (next) start();
		history.pushState({ y: 0 }, '', href);
	}

	/** Back or Forward: the page of the address, at the place it was left, or its section. */
	async function back() {
		rename();
		const href = location.href;
		asked = href;
		const doc = new URL(href).searchParams.get('doc') ?? home;
		let next: OpenPage | undefined;
		try {
			next = doc === path ? undefined : await openPage(doc);
		} catch {
			// The page of the address could not be loaded here: the browser loads it, so the address and the page say the same
			if (asked === href) location.reload();
			return;
		}
		if (asked !== href) return;
		if (next) shown = next;
		await tick();
		await frame();
		if (asked !== href) return;
		const y = (history.state as { y?: number } | null)?.y;
		if (y === undefined) place(location.hash);
		else scrollTo(0, y);
		// Only another page brings the focus to its start: a section of the same page leaves it where the browser put it
		if (next) start();
	}

	/** The focus goes to the start of the page that opened, its title, as a reload would start it: a screen reader says the new page. */
	const start = () => document.getElementById(PAGE_TITLE)?.focus({ preventScroll: true });

	$effect(() => {
		const click = (event: MouseEvent) => {
			const doc = pathOf(event);
			if (doc === undefined) return;
			event.preventDefault();
			void open(doc, (event.target as Element).closest('a')!.href);
		};
		// The manual puts each page where it was itself: the browser would do it before the page has arrived. A reload too: the
		// place is kept as the page goes, and the page opens there again
		history.scrollRestoration = 'manual';
		const PLACE = `telar-manual-place:${location.href}`;
		try {
			const left = sessionStorage.getItem(PLACE);
			sessionStorage.removeItem(PLACE);
			// After the bar of the sections, which the frame draws once it has read the page, so the place is the one that was left
			if (left !== null && !location.hash) tick().then(() => scrollTo(0, Number(left)));
		} catch {
			// Without storage the page opens at its top
		}
		const keep = () => {
			try {
				sessionStorage.setItem(`telar-manual-place:${location.href}`, String(Math.round(scrollY)));
			} catch {
				// Without storage nothing is kept
			}
		};
		addEventListener('pagehide', keep);
		const pop = () => void back();
		document.addEventListener('click', click);
		addEventListener('popstate', pop);
		return () => {
			document.removeEventListener('click', click);
			removeEventListener('popstate', pop);
			removeEventListener('pagehide', keep);
		};
	});
</script>

<ManualFrame {version} current={page}>
	{#snippet children(mode, view, toc)}
		<main>
			{#if page && Body}
				{@const crumb = docs || page.group === 'Foundations' ? `${page.group} / ${page.title}` : undefined}
				{#if crumb}<p class="crumb" data-crumb>{crumb}</p>{/if}
				<h1 id={PAGE_TITLE} tabindex="-1">{page.title}</h1>
				{@render toc(crumb ? levelsOf(page, view) : undefined)}
				{#key path}
					{#if page.group === 'Components'}<ComponentPage {page} {docs} {mode} />{/if}
					<Body />
				{/key}
			{:else}
				<h1 id={PAGE_TITLE} tabindex="-1">Not found</h1>
				<p>No hay una página llamada {path}. <a class="t-link" href={address(home, view)}>Volver al inicio</a></p>
			{/if}
		</main>
	{/snippet}
</ManualFrame>

<style>
	.crumb {
		margin: 8px 0 0;
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	h1 {
		margin: 8px 0 12px;
		font: 400 44px/52px var(--font-title);
	}
</style>
