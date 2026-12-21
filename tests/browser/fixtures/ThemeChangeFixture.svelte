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
	function change(button: Element) {
		changeTheme(() => {
			choice = choice === 'dark' ? 'light' : 'dark';
			applied++;
			flushSync();
		}, button);
	}

	// The drawings of the two icons of the button: it shows the mode it leads to
	const MOON = 'M480-120q-150 0-255-105T120-480q0-150 105-255t255-105v80q-117 0-198.5 81.5T200-480q0 117 81.5 198.5T480-200v80Z';
	const SUN = 'M480-360q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Z';
</script>

<Theme storageKey="theme-change-fixture" bind:choice>
	<p id="here" data-applied={applied}>Modo {choice}.</p>
	<button id="mode" type="button" class="t-iconbtn" aria-label="Cambiar de modo" onclick={(event) => change(event.currentTarget)}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={choice === 'dark' ? SUN : MOON} /></svg>
	</button>
</Theme>
