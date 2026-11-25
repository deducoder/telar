<script lang="ts">
	import type { ManualPage } from './pages';
	import { boardOf } from './components';
	import PieceSection from './PieceSection.svelte';
	import type { Section } from './pieces';
	import DocPage from './DocPage.svelte';
	import type { LoadedDocs } from './documents';

	/** What a page of components is made of: the board of the canvas it comes from and the sentence that says what it is. */
	let { page, sections, mode, docs }: { page: ManualPage; sections: Section[]; mode: 'light' | 'dark'; docs?: LoadedDocs } = $props();
</script>

{#if docs}
	<DocPage {page} {docs} {mode} />
{:else}
	<header>
		<span class="t-badge" data-board>Canvas {boardOf(page.path)}</span>
		<p class="lead" data-description>{page.description}</p>
	</header>

	{#each sections as section (section.name)}
		<PieceSection {section} {mode} />
	{/each}
{/if}

<style>
	/* Only the arrangement of Telar pieces: the lead under the title */
	header {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 12px;
		margin-bottom: 24px;
	}
	.lead {
		margin: 0;
		font: 400 17px/26px var(--font-text);
		color: var(--text-muted);
	}
</style>
