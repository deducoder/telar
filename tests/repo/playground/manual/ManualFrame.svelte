<script lang="ts">
	import type { Snippet } from 'svelte';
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
	// What the canvas calls the first group
	const label: Record<string, string> = { Start: 'Primeros pasos' };
	const address = (path: string) => `?doc=${path}&theme=${theme.mode}`;
</script>

{#snippet icon(path: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

<Theme storageKey={THEME_KEY} bind:choice={theme.choice}>
	<div class="dx">
		<header class="t-topbar">
			<a class="t-topbar-brand" href={address('start')}>Telar<span class="t-badge">v{version}</span></a>
			<!-- The search is only drawn here: finding a piece by name is another page of the work -->
			<button type="button" class="t-search" aria-label="Buscar">{@render icon(icons.search)}<span>Buscar</span><kbd>⌘K</kbd></button>
			<button type="button" class="t-iconbtn" aria-label={theme.mode === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'} onclick={() => theme.toggle()}>
				{@render icon(theme.mode === 'dark' ? icons.sun : icons.moon)}
			</button>
			<a class="t-iconbtn" href="https://github.com/deducoder/telar" aria-label="Repositorio en GitHub">
				<svg class="t-ico" viewBox="0 0 16 16" aria-hidden="true"><path d={icons.github} /></svg>
			</a>
		</header>
		<div class="body">
			<nav class="t-sidenav menu" aria-label="Documentación">
				{#each groups as group (group)}
					<span class="t-sidenav-group">{label[group] ?? group}</span>
					{#each pages.filter((one) => one.group === group) as one (one.path)}
						<a href={address(one.path)}><span>{one.title}</span></a>
					{/each}
				{/each}
			</nav>
			<div class="main">{@render children(theme.mode)}</div>
		</div>
	</div>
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
	@media (min-width: 1024px) {
		.body {
			grid-template-columns: 272px minmax(0, 1fr) 224px;
		}
	}
</style>
