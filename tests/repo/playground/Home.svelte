<script lang="ts">
	import Theme from '../../../components/Theme.svelte';
	import { icons } from './icons';
	import { readable } from './names';

	export interface Scenario {
		name: string;
		title: string;
		note: string;
		steps: string[];
	}

	interface Props {
		version: string;
		/** The scenarios that are reviewed on a real phone. */
		device: Scenario[];
		/** The scenarios of the composition tests, and the fixtures: files of the harness. */
		scenarios: string[];
		fixtures: string[];
	}

	let { version, device, scenarios, fixtures }: Props = $props();

	let choice = $state<'light' | 'dark' | undefined>();
	let query = $state('');
	let system = $state(false);
	$effect(() => {
		const media = matchMedia('(prefers-color-scheme: dark)');
		system = media.matches;
		const change = () => (system = media.matches);
		media.addEventListener('change', change);
		return () => media.removeEventListener('change', change);
	});
	const mode = $derived(choice ?? (system ? 'dark' : 'light'));

	const needle = $derived(query.trim().toLowerCase());
	const matches = (...texts: string[]) => !needle || texts.some((text) => text.toLowerCase().includes(needle));
	const address = (name: string) => `?fixture=${name}&theme=${mode}`;

	const shownDevice = $derived(device.filter((s) => matches(s.name, s.title, s.note)));
	const shownScenarios = $derived(scenarios.filter((name) => matches(name, readable(name))));
	const shownFixtures = $derived(fixtures.filter((name) => matches(name, readable(name))));
</script>

{#snippet icon(path: string, small = false)}
	<svg class={small ? 't-ico t-ico--20' : 't-ico'} viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

{#snippet row(href: string, title: string, small: string, badge = false)}
	<a class="t-row" {href}>
		<span>{title}<small>{small}</small></span>
		{#if badge}<span class="t-badge">{@render icon(icons.phone, true)}iPhone</span>{/if}
		{@render icon(icons.chevron)}
	</a>
{/snippet}

<Theme storageKey="telar-playground-theme" bind:choice>
	<div class="page">
		<header>
			<div>
				<small>Telar v{version}</small>
				<h1>Playground</h1>
			</div>
			<button type="button" class="t-iconbtn" aria-label={mode === 'dark' ? 'Cambiar a claro' : 'Cambiar a oscuro'} onclick={() => (choice = mode === 'dark' ? 'light' : 'dark')}>
				{@render icon(mode === 'dark' ? icons.sun : icons.moon)}
			</button>
		</header>
		<label class="t-affix">
			{@render icon(icons.search, true)}
			<input class="t-input" type="search" placeholder="Buscar componente" aria-label="Buscar componente" bind:value={query} />
		</label>
		{#if shownDevice.length}
			<section>
				<h2>En el iPhone</h2>
				{#each shownDevice as s (s.name)}{@render row(address(s.name), s.title, s.note, true)}{/each}
			</section>
		{/if}
		{#if shownScenarios.length}
			<section>
				<h2>Escenarios</h2>
				{#each shownScenarios as name (name)}{@render row(address(name), readable(name), name)}{/each}
			</section>
		{/if}
		{#if shownFixtures.length}
			<section>
				<h2>Fixtures</h2>
				{#each shownFixtures as name (name)}{@render row(address(name), readable(name), name)}{/each}
			</section>
		{/if}
		{#if !shownDevice.length && !shownScenarios.length && !shownFixtures.length}
			<p class="empty">Nada coincide con "{query}".</p>
		{/if}
	</div>
</Theme>

<style>
	/* Only the arrangement of Telar pieces: the page, its head and its sections */
	:global(html),
	:global(body) {
		margin: 0;
	}
	:global(.telar) {
		min-height: 100dvh;
	}
	.page {
		display: flex;
		flex-direction: column;
		gap: 20px;
		padding: calc(16px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) calc(24px + env(safe-area-inset-bottom, 0px)) calc(16px + env(safe-area-inset-left, 0px));
	}
	header {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 48px;
	}
	header > div {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	header > button {
		margin-right: -8px;
	}
	h1 {
		margin: 0;
		font: 400 32px/40px var(--font-title);
	}
	small {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	section {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	h2 {
		margin: 0 0 4px;
		font: 500 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	.empty {
		margin: 0;
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
</style>
