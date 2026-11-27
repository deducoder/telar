<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import OnThisPage, { type PageSection } from '../../../../components/OnThisPage.svelte';
	import Sheet from '../../../../components/Sheet.svelte';
	import Theme from '../../../../components/Theme.svelte';
	import { icons } from '../icons';
	import ManualSearch from './ManualSearch.svelte';
	import { playgroundTheme, shareTheme, THEME_KEY } from '../theme.svelte';
	import { readHeadings } from './contents';
	import { pages, type ManualPage } from './pages';
	import { address as addressOf, groups, home } from './routes';

	interface Props {
		version: string;
		/** The page that is open; none when the address names a page that does not exist. */
		current?: ManualPage;
		/** `toc` draws the row of "En esta página" where the page wants it (under its title) on a phone; on a wide screen it draws nothing, the frame keeps the rail. */
		children: Snippet<[mode: 'light' | 'dark', view: 'light' | 'dark' | undefined, toc: Snippet]>;
	}

	let { version, current, children }: Props = $props();

	const theme = playgroundTheme();
	shareTheme(theme);
	// The manual is compact under 720: it is the breakpoint of this site and not one of the system, which are 1024 and 1280
	const narrow = new MediaQuery('max-width: 719px');
	let menuOpen = $state(false);
	$effect(() => {
		if (!narrow.current) menuOpen = false;
	});
	let searching = $state(false);
	let searchButton = $state<HTMLElement>();
	// ⌘K and Ctrl+K open the search on a desktop; the phone has its icon. The button takes the focus first, so it is where the focus returns
	function shortcut(event: KeyboardEvent) {
		if (narrow.current || event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
		event.preventDefault();
		searchButton?.focus();
		searching = true;
	}
	const address = (path: string) => addressOf(path, theme.view);

	// "En esta página" is read from the headings of the page, and read again if the page changes. It needs two sections to be worth a jump.
	// The rail has room from 1024, where the third column of the grid is; below it, the row that opens a sheet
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
	const toc = $derived(sections.length >= 2 ? sections : []);
</script>

{#snippet icon(path: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

{#snippet menu(className: string)}
	<nav class="t-sidenav {className}" aria-label="Documentación">
		{#each groups as group (group)}
			<span class="t-sidenav-group">{group}</span>
			{#each pages.filter((one) => one.group === group) as one (one.path)}
				<a href={address(one.path)} aria-current={one.path === current?.path ? 'page' : undefined}><span>{one.title}</span></a>
			{/each}
		{/each}
	</nav>
{/snippet}

{#snippet tocRow()}
	{#if !wide.current && toc.length}
		<div class="tocrow"><OnThisPage sections={toc} label="En esta página" closeLabel="Cerrar" compact /></div>
	{/if}
{/snippet}

{#snippet themeButton(plain: boolean)}
	<button type="button" class="t-iconbtn" class:t-iconbtn--plain={plain} aria-label={theme.mode === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'} onclick={() => theme.toggle()}>
		{@render icon(theme.mode === 'dark' ? icons.sun : icons.moon)}
	</button>
{/snippet}

{#snippet github(plain: boolean)}
	<a class="t-iconbtn" class:t-iconbtn--plain={plain} href="https://github.com/deducoder/telar" aria-label="Repositorio en GitHub">
		<svg class="t-ico" viewBox="0 0 16 16" aria-hidden="true"><path d={icons.github} /></svg>
	</a>
{/snippet}

<svelte:window onkeydown={shortcut} />

<Theme storageKey={THEME_KEY} bind:choice={theme.choice} {...theme.attrs} {@attach theme.canvas}>
	<div class="dx" class:narrow={narrow.current} class:withrow={!wide.current}>
		<header class="t-topbar" class:t-topbar--compact={narrow.current}>
			{#if narrow.current}
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Menú" aria-haspopup="dialog" aria-expanded={menuOpen} onclick={() => (menuOpen = true)}>{@render icon(icons.menu)}</button>
			{/if}
			<a class="t-topbar-brand" href={address(home)}>Telar<span class="t-badge">v{version}</span></a>
			{#if narrow.current}
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Buscar" aria-haspopup="dialog" bind:this={searchButton} onclick={() => (searching = true)}>{@render icon(icons.search)}</button>
			{:else}
				<button type="button" class="t-search" aria-label="Buscar" aria-haspopup="dialog" bind:this={searchButton} onclick={() => (searching = true)}>{@render icon(icons.search)}<span>Buscar</span><kbd>⌘K</kbd></button>
			{/if}
			{@render themeButton(narrow.current)}
			{@render github(narrow.current)}
		</header>
		<div class="body">
			{#if !narrow.current}{@render menu('menu')}{/if}
			<div class="main" bind:this={main}>{@render children(theme.mode, theme.view, tocRow)}</div>
			{#if wide.current && toc.length}
				<aside class="toc"><OnThisPage sections={toc} label="En esta página" closeLabel="Cerrar" /></aside>
			{/if}
		</div>
	</div>
	<ManualSearch bind:open={searching} narrow={narrow.current} view={theme.view} />
	{#if narrow.current}
		<Sheet bind:open={menuOpen} size="full" title="Telar" closeLabel="Cerrar">
			{@render menu('sheetmenu')}
		</Sheet>
	{/if}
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
	.dx > :global(.t-topbar) {
		position: sticky;
		top: 0;
		z-index: var(--z-bar);
	}
	.body {
		display: grid;
		grid-template-columns: 272px minmax(0, 1fr);
		gap: 48px;
		padding: 24px 24px 96px;
	}
	.menu {
		position: sticky;
		top: 88px;
		align-self: start;
		width: 272px;
		max-height: calc(100dvh - 112px);
		overflow-y: auto;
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
	/* A jump leaves the heading under the bar (64), or under the bar (64 or 56) and the row (72) where the row is drawn */
	.main :global(h2),
	.main :global(h3) {
		scroll-margin-top: 80px;
	}
	.withrow .main :global(h2),
	.withrow .main :global(h3) {
		scroll-margin-top: 152px;
	}
	.narrow .main :global(h2),
	.narrow .main :global(h3) {
		scroll-margin-top: 144px;
	}
	/* The row stays under the bar while the page goes by, so it always says where the person is */
	.tocrow {
		position: sticky;
		top: 64px;
		z-index: calc(var(--z-bar) - 1);
		padding: 8px 0;
		background: var(--surface);
	}
	/* The row is a layer of its own under the bar, and its sheet is drawn inside it: while the sheet is open (and while it leaves)
	   the row goes up to the tier of a sheet, so the sheet and its veil cover the bar as the sheet of the menu does */
	.tocrow:has(:global(.t-veil)) {
		z-index: var(--z-sheet);
	}
	.narrow .tocrow {
		top: 56px;
		margin: 0 -16px;
		padding: 8px 16px;
	}
	/* In the sheet the menu has no box of its own */
	.sheetmenu {
		width: auto;
		padding: 0;
		background: none;
	}
	.narrow .body {
		display: block;
		padding: 0 16px 40px;
	}
	@media (min-width: 1024px) {
		.body {
			grid-template-columns: 272px minmax(0, 1fr) 224px;
		}
	}
</style>
