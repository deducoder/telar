<script module lang="ts">
	/** The `id` of the title of a page of the manual: its leaving brings the crumbs to the bar of the sections. */
	export const PAGE_TITLE = 'page-title';
</script>

<script lang="ts">
	import { untrack, type Component, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import type { Breadcrumb } from '../../../components/Breadcrumbs/Breadcrumbs.svelte';
	import type HoldMenu from '../../../components/HoldMenu/HoldMenu.svelte';
	import OnThisPage, { type PageSection } from '../../../components/OnThisPage/OnThisPage.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import { layerIsOpen } from '../../../components/Layer/Layer.svelte';
	import SearchShortcut from '../../../components/SearchShortcut/SearchShortcut.svelte';
	import Theme from '../../../components/Theme/Theme.svelte';
	import { icons } from '../icons';
	import ManualFoot from './ManualFoot.svelte';
	import ManualMenu from './ManualMenu.svelte';
	import { REPOSITORY } from './install';
	import { playgroundTheme, shareTheme, THEME_KEY } from '../theme.svelte';
	import { readHeadings } from './contents';
	import type { ManualPage } from './pages';
	import { address as addressOf, home } from './routes';

	interface Props {
		version: string;
		/** The page that is open; none when the address names a page that does not exist. */
		current?: ManualPage;
		/** `toc` draws the bar of "En esta página" where the page wants it (under its title), with the levels of the page; on a wide screen it goes beside the rail. */
		children: Snippet<[mode: 'light' | 'dark', view: 'light' | 'dark' | undefined, toc: Snippet<[breadcrumbs?: Breadcrumb[]]>]>;
	}

	let { version, current, children }: Props = $props();

	const theme = playgroundTheme();
	shareTheme(theme);
	// The manual is compact under 720: it is the breakpoint of this site and not one of the system, which are 1024 and 1280
	const narrow = new MediaQuery('max-width: 719px');
	let menuOpen = $state(false);
	// The menu opens at half height each time: a hand grows it to full, and that height ends when it closes
	let menuSize = $state<'half' | 'full'>('half');
	function openMenu() {
		menuSize = 'half';
		menuOpen = true;
	}
	$effect(() => {
		if (!narrow.current) menuOpen = false;
	});
	// A page chosen in the sheet of the phone is seen at once: the sheet closes as the page changes
	$effect(() => {
		void current;
		untrack(() => (menuOpen = false));
	});
	let searching = $state(false);
	// The search and its index are asked for when it first opens, not with every page: a page asks only for the files it shows
	let Search = $state<Component<{ open: boolean; view?: 'light' | 'dark'; version: string; ontheme: () => void }>>();
	$effect(() => {
		if (searching && !Search) void import('./ManualSearch.svelte').then((module) => (Search = module.default));
	});
	// The menu of a link that is held is only for a finger: a computer with no touch screen does not ask for it
	let Hold = $state.raw<typeof HoldMenu>();
	$effect(() => {
		if (matchMedia('(any-pointer: coarse)').matches) void import('../../../components/HoldMenu/HoldMenu.svelte').then((module) => (Hold = module.default));
	});
	// ⌘K or Control K opens it before it has arrived, as the palette does once it is here
	function searchKey(event: KeyboardEvent) {
		if (Search || event.defaultPrevented || event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || layerIsOpen()) return;
		event.preventDefault();
		searching = true;
	}
	const address = (path: string) => addressOf(path, theme.view);

	// "En esta página" is read from the headings of the page, and read again if the page changes. The rail needs two sections to be worth it.
	// It has room from 1024, where the third column of the grid is; below it, the bar with progress, which with one section shows its name
	const wide = new MediaQuery('min-width: 1024px');
	let main = $state<HTMLElement>();
	let sections = $state<PageSection[]>([]);
	$effect(() => {
		if (!main) return;
		const root = main;
		const read = () => {
			const found = readHeadings(root);
			if (JSON.stringify(found) !== JSON.stringify(untrack(() => sections))) sections = found;
		};
		read();
		const watch = new MutationObserver(read);
		watch.observe(root, { childList: true, subtree: true, characterData: true });
		return () => watch.disconnect();
	});
	const position = (n: number, total: number) => `${n} de ${total}`;
</script>

{#snippet icon(path: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

<!-- The bar of the sections goes in the column of the page at every size and only says where the page is: the rail is where a section is chosen. Once the title of the page has gone, it says its crumbs, which lead to its group -->
{#snippet tocRow(breadcrumbs?: Breadcrumb[])}
	{#if sections.length}
		<div class="tocrow"><OnThisPage {sections} label="En esta página" closeLabel="Cerrar" progress {breadcrumbs} breadcrumbsLabel="Dónde estás" title={PAGE_TITLE} {position} /></div>
	{/if}
{/snippet}

{#snippet themeButton(plain: boolean)}
	<button type="button" class="t-iconbtn" class:t-iconbtn--plain={plain} aria-label={theme.mode === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'} onclick={(event) => theme.toggle(event.currentTarget)}>
		{@render icon(theme.mode === 'dark' ? icons.sun : icons.moon)}
	</button>
{/snippet}

{#snippet github(plain: boolean)}
	<a class="t-iconbtn" class:t-iconbtn--plain={plain} href={REPOSITORY} aria-label="Repositorio en GitHub">
		<svg class="t-ico" viewBox="0 0 16 16" aria-hidden="true"><path d={icons.github} /></svg>
	</a>
{/snippet}

<svelte:window onkeydown={searchKey} />

<Theme storageKey={THEME_KEY} bind:choice={theme.choice} {...theme.attrs} {@attach theme.canvas}>
	<div class="dx" class:narrow={narrow.current} class:withrow={sections.length > 0}>
		<header class="t-topbar" class:t-topbar--compact={narrow.current}>
			{#if narrow.current}
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Menú" aria-haspopup="dialog" aria-expanded={menuOpen} onclick={openMenu}>{@render icon(icons.menu)}</button>
			{/if}
			<a class="t-topbar-brand" href={address(home)}>Telar<span class="t-badge">v{version}</span></a>
			{#if narrow.current}
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Buscar" aria-haspopup="dialog" onclick={() => (searching = true)}>{@render icon(icons.search)}</button>
			{:else}
				<button type="button" class="t-search" aria-label="Buscar" aria-haspopup="dialog" onclick={() => (searching = true)}>{@render icon(icons.search)}<span>Buscar</span><SearchShortcut /></button>
			{/if}
			{@render themeButton(narrow.current)}
			{@render github(narrow.current)}
		</header>
		<div class="body">
			{#if !narrow.current}<ManualMenu {current} view={theme.view} class="menu" />{/if}
			<div class="main" bind:this={main}>{@render children(theme.mode, theme.view, tocRow)}</div>
			{#if wide.current && sections.length >= 2}
				<aside class="toc"><OnThisPage {sections} label="En esta página" closeLabel="Cerrar" /></aside>
			{/if}
		</div>
		<!-- The footer closes the whole page, under the menu, the page and On this page, inside the same margins -->
		<div class="foot"><ManualFoot view={theme.view} /></div>
	</div>
	{#if Search}<Search bind:open={searching} view={theme.view} {version} ontheme={() => theme.toggle()} />{/if}
	{#if narrow.current}
		<Sheet bind:open={menuOpen} bind:size={menuSize} title="Telar" closeLabel="Cerrar">
			<ManualMenu {current} view={theme.view} class="sheetmenu" />
		</Sheet>
	{/if}
	{#if Hold}<Hold label="Enlace" openLabel="Abrir" copyLabel="Copiar enlace" shareLabel="Compartir" copiedLabel="Enlace copiado" copyFailedLabel="No se pudo copiar el enlace" />{/if}
</Theme>

<style>
	/* Only the arrangement of Telar pieces: the bar stays on top, the menu beside the page. 272 | page | 224 is the grid of 10 Docs;
	   the 224 on the right is "On this page", which stays in view while the page goes by */
	:global(html),
	:global(body) {
		margin: 0;
	}
	:global(.telar) {
		min-height: 100dvh;
	}
	/* The interface is the base of every screen (Typography), and neither `.telar` nor the browser gives it to a text with no style of
	   its own. Code is read letter by letter, in the mono family */
	.dx {
		font: 400 16px/24px var(--font-text);
	}
	.main :global(code),
	.main :global(code *) {
		font-family: var(--font-mono);
	}
	/* A long name of a file or an import breaks where the line ends; a table and a block of code scroll by themselves */
	.main :global(:is(p, li) code) {
		overflow-wrap: anywhere;
	}
	.dx > :global(.t-topbar) {
		position: sticky;
		top: 0;
		z-index: var(--z-bar);
	}
	/* Its ground and its line go from edge to edge; what it holds lines up with the block of the manual: the brand where the menu
	   starts, the last button where "En esta página" ends. Up to 1460 that is the 24 of the bar */
	.dx > :global(.t-topbar:not(.t-topbar--compact)) {
		padding-inline: max(24px, calc((100% - 1412px) / 2));
	}
	/* The brand and four buttons of 44 do not fit under 360 with room between them: the buttons touch, and each keeps its 44 */
	@media (max-width: 359px) {
		.dx > :global(.t-topbar--compact) {
			gap: 0;
		}
	}
	.body {
		display: grid;
		grid-template-columns: 272px minmax(0, 1fr);
		gap: 48px;
		padding: 24px;
	}
	/* On a desktop the column of the menu is the box that scrolls, as high as the screen under the top bar, and it stays while the page
	   goes by. Its right 8 are left to the scrollbar. Its rule is here, with the grid, and not in the menu: a style of its own would be one
	   more file to ask for on every page */
	.body > :global(.menu) {
		position: sticky;
		top: 88px;
		align-self: start;
		width: 272px;
		height: calc(100dvh - 112px);
		box-sizing: border-box;
		padding-right: 8px;
		overflow-y: auto;
	}
	.foot {
		padding: 0 24px 24px;
	}
	.narrow .foot {
		padding: 0 16px 16px;
	}
	.main {
		min-width: 0;
		max-width: 820px;
	}
	.toc {
		position: sticky;
		top: 88px;
		align-self: start;
		padding-top: 16px;
	}
	/* A jump leaves the heading under the top bar (64), or under it (64 or 56) and the bar of "En esta página" (66) where that one is drawn */
	.main :global(h2),
	.main :global(h3) {
		scroll-margin-top: 80px;
	}
	.withrow .main :global(h2),
	.withrow .main :global(h3),
	/* A page with props always has that bar, which is drawn after the address of the page is looked for */
	.main :global([data-api] h4) {
		scroll-margin-top: 144px;
	}
	.narrow .main :global(h2),
	.narrow .main :global(h3),
	.narrow .main :global([data-api] h4) {
		scroll-margin-top: 136px;
	}
	/* The address of an example leaves it whole under those two bars too, and the one of a state leaves its pill 13 further down, where its strip puts it.
	   As the props, they do not wait for the bar of "En esta página", which is drawn after the address of the page is looked for */
	.main :global([data-demo]) {
		scroll-margin-top: 144px;
	}
	.main :global([data-states] .t-pill) {
		scroll-margin-top: 157px;
	}
	.narrow .main :global([data-demo]) {
		scroll-margin-top: 136px;
	}
	.narrow .main :global([data-states] .t-pill) {
		scroll-margin-top: 149px;
	}
	/* The bar stays right under the top bar while the page goes by, so it always says where the person is */
	.tocrow {
		position: sticky;
		top: 64px;
		z-index: calc(var(--z-bar) - 1);
		margin-bottom: 8px;
	}
	.narrow .tocrow {
		top: 56px;
		margin: 0 -16px 8px;
	}
	.narrow .body {
		display: block;
		padding: 0 16px;
	}
	/* From 1024 the menu, the page and "En esta página" are one block: 272 + 48 + 820 + 48 + 224 = 1412. Up to 1460 it fills the screen as
	   it always did; wider, it stops at 1412 and stays in the middle, as the documentation of Docker. A page without "En esta página"
	   keeps that column empty, so nothing moves between pages */
	@media (min-width: 1024px) {
		.body {
			grid-template-columns: 272px minmax(0, 1fr) 224px;
			max-width: 1412px;
			box-sizing: content-box;
			margin-inline: auto;
		}
		/* The footer closes that same block, with its width */
		.foot {
			max-width: 1412px;
			box-sizing: content-box;
			margin-inline: auto;
		}
	}
</style>
