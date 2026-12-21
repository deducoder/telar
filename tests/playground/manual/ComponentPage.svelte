<script lang="ts">
	import type { ManualPage } from './pages';
	import { boardOf } from './components';
	import DocPage from './DocPage.svelte';
	import type { LoadedDocs } from './documents';

	/** The page of a component: what its board of the canvas says (`docs/<board>.ts`), with its examples drawn live. A board with no file of its own yet shows only what it is. */
	let { page, mode, view, docs }: { page: ManualPage; mode: 'light' | 'dark'; view?: 'light' | 'dark'; docs?: LoadedDocs } = $props();
</script>

{#if docs}
	<DocPage {page} {docs} {mode} {view} />
{:else}
	<header>
		{#if boardOf(page.path)}<span class="t-badge" data-board>Canvas {boardOf(page.path)}</span>{/if}
		<p class="lead" data-description>{page.description}</p>
	</header>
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
