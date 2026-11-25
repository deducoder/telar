<script lang="ts">
	import Shell from './Shell.svelte';
	import { icons } from './icons';
	import { readable } from './names';
	import { address as manual } from './manual/routes';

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
		/** The pieces with every state named. */
		pieces: { name: string; title: string; count: number }[];
		/** The scenarios of the composition tests, and the fixtures: files of the harness. */
		scenarios: string[];
		fixtures: string[];
	}

	let { version, device, pieces, scenarios, fixtures }: Props = $props();

	let query = $state('');

	const needle = $derived(query.trim().toLowerCase());
	const matches = (...texts: string[]) => !needle || texts.some((text) => text.toLowerCase().includes(needle));
	const address = (name: string, mode: string) => `?fixture=${name}&theme=${mode}`;
	const stepsPage = (name: string, mode: string) => `?scenario=${name}&theme=${mode}`;

	const shownDevice = $derived(device.filter((s) => matches(s.name, s.title, s.note)));
	const shownPieces = $derived(pieces.filter((p) => matches(p.name, p.title)));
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

<Shell eyebrow="Telar v{version}" title="Playground">
	{#snippet children(mode, view)}
		<a class="t-btn t-btn--secondary t-btn--block" href={manual('start', view)}>Open the manual</a>
		<label class="t-affix">
			{@render icon(icons.search, true)}
			<input class="t-input" type="search" placeholder="Search pieces" aria-label="Search pieces" bind:value={query} />
		</label>
		{#if shownDevice.length}
			<section>
				<h2>On the iPhone</h2>
				{#each shownDevice as s (s.name)}{@render row(stepsPage(s.name, mode), s.title, s.note, true)}{/each}
			</section>
		{/if}
		{#if shownPieces.length}
			<section>
				<h2>Pieces</h2>
				{#each shownPieces as p (p.name)}{@render row(`?piece=${p.name}&theme=${mode}`, p.title, `${p.count} states`)}{/each}
			</section>
		{/if}
		{#if shownScenarios.length}
			<section>
				<h2>Scenarios</h2>
				{#each shownScenarios as name (name)}{@render row(address(name, mode), readable(name), name)}{/each}
			</section>
		{/if}
		{#if shownFixtures.length}
			<section>
				<h2>Fixtures</h2>
				{#each shownFixtures as name (name)}{@render row(address(name, mode), readable(name), name)}{/each}
			</section>
		{/if}
		{#if !shownDevice.length && !shownPieces.length && !shownScenarios.length && !shownFixtures.length}
			<p class="empty">Nada coincide con "{query}".</p>
		{/if}
	{/snippet}
</Shell>

<style>
	/* Only the arrangement of Telar pieces: the sections of the list */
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
