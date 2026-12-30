<script lang="ts">
	import TryIt from '../../playground/manual/docs/TryIt.svelte';
	import { attemptOf } from '../../playground/manual/documents';
	import { playgroundTheme, shareTheme } from '../../playground/theme.svelte';

	// The example to try of a piece that opens over the page, with a page longer than the window around it
	const theme = playgroundTheme();
	shareTheme(theme);
	const load = attemptOf('sheets/try-sheet');
</script>

<div class="telar" data-theme={theme.mode} style="padding:16px 16px 1200px">
	{#await load then loaded}<TryIt id="try-sheet" piece="Sheet" loaded={loaded!} />{/await}
</div>
