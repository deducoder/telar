<script lang="ts">
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Sheet from '../../../../components/Sheet.svelte';
	import Theme from '../../../../components/Theme.svelte';
	import { icons } from '../icons';
	import { playgroundTheme, THEME_KEY } from '../theme.svelte';
	import { groups, pages, type ManualPage } from './pages';

	interface Props {
		version: string;
		/** The page that is open; none when the address names a page that does not exist. */
		current?: ManualPage;
		children: Snippet<[mode: 'light' | 'dark']>;
	}

	let { version, current, children }: Props = $props();

	const theme = playgroundTheme();
	// The manual is compact under 720: it is the breakpoint of this site and not one of the system, which are 1024 and 1280
	const narrow = new MediaQuery('max-width: 719px');
	let menuOpen = $state(false);
	$effect(() => {
		if (!narrow.current) menuOpen = false;
	});
	// What the canvas calls the first group
	const label: Record<string, string> = { Start: 'Primeros pasos' };
	const address = (path: string) => `?doc=${path}&theme=${theme.mode}`;
</script>

{#snippet icon(path: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

{#snippet menu(className: string)}
	<nav class="t-sidenav {className}" aria-label="Documentación">
		{#each groups as group (group)}
			<span class="t-sidenav-group">{label[group] ?? group}</span>
			{#each pages.filter((one) => one.group === group) as one (one.path)}
				<a href={address(one.path)} aria-current={one.path === current?.path ? 'page' : undefined}><span>{one.title}</span></a>
			{/each}
		{/each}
	</nav>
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

<Theme storageKey={THEME_KEY} bind:choice={theme.choice}>
	<div class="dx" class:narrow={narrow.current}>
		<header class="t-topbar" class:t-topbar--compact={narrow.current}>
			{#if narrow.current}
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Menú" aria-haspopup="dialog" aria-expanded={menuOpen} onclick={() => (menuOpen = true)}>{@render icon(icons.menu)}</button>
			{/if}
			<a class="t-topbar-brand" href={address('start')}>Telar<span class="t-badge">v{version}</span></a>
			<!-- The search is only drawn here: finding a piece by name is another page of the work, and its shortcut hint (⌘K) comes with it -->
			{#if narrow.current}
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Buscar">{@render icon(icons.search)}</button>
			{:else}
				<button type="button" class="t-search" aria-label="Buscar">{@render icon(icons.search)}<span>Buscar</span></button>
			{/if}
			{@render themeButton(narrow.current)}
			{@render github(narrow.current)}
		</header>
		<div class="body">
			{#if !narrow.current}{@render menu('menu')}{/if}
			<div class="main">{@render children(theme.mode)}</div>
		</div>
	</div>
	{#if narrow.current}
		<Sheet bind:open={menuOpen} size="full" title="Telar" closeLabel="Cerrar">
			{@render menu('sheetmenu')}
		</Sheet>
	{/if}
</Theme>

<style>
	/* Only the arrangement of Telar pieces: the bar stays on top, the menu beside the page. 272 | page | 224 is the grid of 10 Docs;
	   the 224 on the right is left free for "On this page" */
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
