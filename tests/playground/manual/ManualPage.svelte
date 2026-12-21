<script lang="ts">
	import { tick, type Component } from 'svelte';
	import ComponentPage from './ComponentPage.svelte';
	import ManualFrame from './ManualFrame.svelte';
	import type { ManualPage } from './pages';
	import type { LoadedDocs } from './documents';
	import { openPage, type OpenPage } from './open';
	import { address, home } from './routes';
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
		place(to.hash);
		history.pushState(null, '', href);
	}

	$effect(() => {
		const click = (event: MouseEvent) => {
			const doc = pathOf(event);
			if (doc === undefined) return;
			event.preventDefault();
			void open(doc, (event.target as Element).closest('a')!.href);
		};
		document.addEventListener('click', click);
		return () => document.removeEventListener('click', click);
	});
</script>

<ManualFrame {version} current={page}>
	{#snippet children(mode, view, toc)}
		<main>
			{#if page && Body}
				{@const crumb = docs || page.group === 'Foundations' ? `${page.group} / ${page.title}` : undefined}
				{#if crumb}<p class="crumb" data-crumb>{crumb}</p>{/if}
				<h1 id={PAGE_TITLE}>{page.title}</h1>
				{@render toc(crumb)}
				{#key path}
					{#if page.group === 'Components'}<ComponentPage {page} {docs} {mode} {view} />{/if}
					<Body />
				{/key}
			{:else}
				<h1>Not found</h1>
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
