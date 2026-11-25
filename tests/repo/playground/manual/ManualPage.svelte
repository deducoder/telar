<script lang="ts">
	import type { Component } from 'svelte';
	import Shell from '../Shell.svelte';
	import type { ManualPage } from './pages';

	/** The page the address names, already loaded: `main.ts` waits for it before it says the page is ready. */
	let { path, page, body: Body }: { path: string; page: ManualPage | undefined; body: Component | undefined } = $props();
</script>

{#if page && Body}
	<Shell eyebrow={page.group} title={page.title}>
		{#snippet children()}
			<main><Body /></main>
		{/snippet}
	</Shell>
{:else}
	<Shell eyebrow="Manual" title="Not found">
		{#snippet children(mode)}
			<main><p>No hay una página llamada {path}. <a class="t-link" href="?doc=start&theme={mode}">Volver al inicio</a></p></main>
		{/snippet}
	</Shell>
{/if}
