<script lang="ts">
	import type { Component } from 'svelte';
	import ComponentPage from './ComponentPage.svelte';
	import ManualFrame from './ManualFrame.svelte';
	import type { ManualPage } from './pages';
	import type { Section } from './pieces';
	import { address, home } from './routes';

	/** The page the address names, already loaded: `main.ts` waits for it before it says the page is ready. */
	let { path, page, body: Body, sections = [], version }: { path: string; page: ManualPage | undefined; body: Component | undefined; sections?: Section[]; version: string } = $props();
</script>

<ManualFrame {version} current={page}>
	{#snippet children(mode, view, toc)}
		<main>
			{#if page && Body}
				<h1>{page.title}</h1>
				{@render toc()}
				{#if page.group === 'Components'}<ComponentPage {page} {sections} {mode} />{/if}
				<Body />
			{:else}
				<h1>Not found</h1>
				<p>No hay una página llamada {path}. <a class="t-link" href={address(home, view)}>Volver al inicio</a></p>
			{/if}
		</main>
	{/snippet}
</ManualFrame>

<style>
	h1 {
		margin: 8px 0 12px;
		font: 400 44px/52px var(--font-title);
	}
</style>
