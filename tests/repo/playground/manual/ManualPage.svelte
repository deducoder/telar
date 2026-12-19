<script lang="ts">
	import type { Component } from 'svelte';
	import ComponentPage from './ComponentPage.svelte';
	import ManualFrame from './ManualFrame.svelte';
	import type { ManualPage } from './pages';
	import type { LoadedDocs } from './documents';
	import { address, home } from './routes';
	import { PAGE_TITLE } from './ManualFrame.svelte';

	/** The page the address names, already loaded: `main.ts` waits for it before it says the page is ready. */
	let { path, page, body: Body, docs, version }: { path: string; page: ManualPage | undefined; body: Component | undefined; docs?: LoadedDocs; version: string } = $props();
</script>

<ManualFrame {version} current={page}>
	{#snippet children(mode, view, toc)}
		<main>
			{#if page && Body}
				{@const crumb = docs || page.group === 'Foundations' ? `${page.group} / ${page.title}` : undefined}
				{#if crumb}<p class="crumb" data-crumb>{crumb}</p>{/if}
				<h1 id={PAGE_TITLE}>{page.title}</h1>
				{@render toc(crumb)}
				{#if page.group === 'Components'}<ComponentPage {page} {docs} {mode} {view} />{/if}
				<Body />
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
