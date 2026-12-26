<script module lang="ts">
	export const page = { title: 'Changes', group: 'Foundations', family: 'Contrato', order: 18 };
</script>

<script lang="ts">
	import log from '../../../../../CHANGELOG.md?raw';
	import ChangeLine from '../../ChangeLine.svelte';
	import ChangeLists from '../../ChangeLists.svelte';
	import { parseChangelog } from '../../changelog';
	import ReleaseDate from '../../ReleaseDate.svelte';
	import FoundationPage from '../../foundations/FoundationPage.svelte';

	// The page is CHANGELOG.md as it is when the manual is built: nothing here is written by hand
	const { intro, versions } = parseChangelog(log);
</script>

<FoundationPage lede="Qué cambia en cada versión de Telar y qué revisar en un producto antes de subir.">
	<div class="changelog" data-changelog>
		<div class="intro">
			{#each intro as paragraph, at (at)}
				<p><ChangeLine line={paragraph} /></p>
			{/each}
		</div>
		{#each versions as version, at (at)}
			<section>
				<h2>{version.title}</h2>
				<ReleaseDate version={version.title} />
				<ChangeLists lists={version.lists} />
			</section>
		{/each}
	</div>
</FoundationPage>

<style>
	/* Only the arrangement of Telar tokens; the lists of each version bring their own */
	.changelog {
		display: grid;
		gap: 48px;
		min-width: 0;
		overflow-wrap: anywhere;
		font: 400 15px/24px var(--font-text);
	}
	.intro p {
		margin: 0 0 12px;
		max-width: 720px;
	}
	section {
		min-width: 0;
	}
</style>
