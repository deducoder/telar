<script module lang="ts">
	export const page = { title: 'Migration', group: 'Foundations', family: 'Contrato', order: 19 };
</script>

<script lang="ts">
	import log from '../../../../../../CHANGELOG.md?raw';
	import ChangeLists from '../../ChangeLists.svelte';
	import { changesBetween, parseChangelog } from '../../changelog';
	import FoundationPage from '../../foundations/FoundationPage.svelte';

	// Read from CHANGELOG.md when the manual is built. The two ends are fixed: this guide does not take what comes after v0.9.0
	const lists = changesBetween(parseChangelog(log).versions, '0.7.0', '0.9.0');
	const nothing = (title: string) => lists.find((list) => list.title === title)!.items[0].text === 'Nada.';
</script>

<FoundationPage lede="Cómo pasar un producto de Telar v0.7.0 a v0.9.0 de una sola vez, sin revisar versión por versión.">
	<section data-changes>
		<h2>What changes</h2>
		<p>Lo de v0.8.0 y v0.9.0 junto, de lo más antiguo a lo más nuevo. Cada cambio dice cómo era, cómo es ahora y qué revisar o poner en su lugar.</p>
		{#if nothing('Breaking') && nothing('Deprecated')}
			<p data-nothing-gone>De v0.7.0 a v0.9.0 ningún nombre público se quitó, cambió de tipo ni se deprecó.</p>
		{/if}
		<ChangeLists {lists} />
	</section>
</FoundationPage>

<style>
	/* A long name in code can be wider than the page on a phone */
	section {
		min-width: 0;
		overflow-wrap: anywhere;
	}
</style>
