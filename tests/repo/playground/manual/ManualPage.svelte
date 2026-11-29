<script lang="ts">
	import type { Component } from 'svelte';
	import ComponentPage from './ComponentPage.svelte';
	import ManualFoot from './ManualFoot.svelte';
	import ManualFrame from './ManualFrame.svelte';
	import type { ManualPage } from './pages';
	import type { LoadedDocs } from './documents';
	import { address, home } from './routes';

	/** The page the address names, already loaded: `main.ts` waits for it before it says the page is ready. */
	let { path, page, body: Body, docs, version }: { path: string; page: ManualPage | undefined; body: Component | undefined; docs?: LoadedDocs; version: string } = $props();
</script>

<ManualFrame {version} current={page}>
	{#snippet children(mode, view, toc)}
		<main>
			{#if page && Body}
				{#if docs || page.family === 'Color' || page.family === 'Tipografía' || page.family === 'Forma y movimiento'}<p class="crumb" data-crumb>{page.group} / {page.title}</p>{/if}
				<h1>{page.title}</h1>
				{@render toc()}
				{#if page.group === 'Components'}<ComponentPage {page} {docs} {mode} {view} />{/if}
				<Body />
			{:else}
				<h1>Not found</h1>
				<p>No hay una página llamada {path}. <a class="t-link" href={address(home, view)}>Volver al inicio</a></p>
			{/if}
		</main>
		<ManualFoot {view} />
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
