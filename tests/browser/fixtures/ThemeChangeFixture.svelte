<script lang="ts">
	import { flushSync } from 'svelte';
	import Theme, { changeTheme } from '../../../components/Theme/Theme.svelte';

	/** `theme` is the mode it opens in; `novt` takes view transitions away from the browser, as one that has none. */
	let { theme = 'light', novt = '' }: { theme?: 'light' | 'dark'; novt?: string } = $props();
	if (novt) Object.defineProperty(document, 'startViewTransition', { value: undefined, configurable: true });

	let choice = $state<'light' | 'dark' | undefined>(theme);
	/** How many times the product changed its mode: `changeTheme` calls it once, whatever the browser can do. */
	let applied = $state(0);

	// The change of the product, as it writes it: its state changes and the page is drawn again before `changeTheme` takes the new one
	function change() {
		changeTheme(() => {
			choice = choice === 'dark' ? 'light' : 'dark';
			applied++;
			flushSync();
		});
	}
</script>

<Theme storageKey="theme-change-fixture" bind:choice>
	<p id="here" data-applied={applied}>Modo {choice}.</p>
	<button id="mode" type="button" class="t-btn" onclick={change}>Cambiar de modo</button>
</Theme>
