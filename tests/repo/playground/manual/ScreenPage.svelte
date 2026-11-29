<script lang="ts">
	import type { Component } from 'svelte';
	import Theme from '../../../../components/Theme/Theme.svelte';
	import { icons } from '../icons';
	import { playgroundTheme, THEME_KEY } from '../theme.svelte';
	import { stayInPlace } from './place';
	import { address } from './routes';

	/** An example of a page of components on a screen of its own: what the phone opens full screen from a page of the manual. */
	let { path, id, demo }: { path: string; id: string; demo: Component | undefined } = $props();

	const theme = playgroundTheme();
	const Demo = $derived(demo);
	const back = $derived(`${address(path, theme.view)}#demo-${id}`);
</script>

<Theme storageKey={THEME_KEY} bind:choice={theme.choice} {...theme.attrs} {@attach theme.canvas}>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (it only keeps the links of the example from leaving the screen; its own way back still leaves) -->
	<div class="screen" data-screen={id} onclick={(event) => (event.target as Element).closest('.back') || stayInPlace(event)}>
		<a class="t-iconbtn back" href={back} aria-label="Volver">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icons.back} /></svg>
		</a>
		{#if Demo}
			<Demo />
		{:else}
			<p>No hay un ejemplo llamado {id} en {path}.</p>
		{/if}
	</div>
</Theme>

<style>
	/* The example fills the screen; the safe areas of the device (notch, home indicator, rounded corners) are the screen's, not the example's */
	:global(html),
	:global(body) {
		margin: 0;
	}
	.screen {
		position: relative;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 16px;
		min-height: 100dvh;
		padding: calc(16px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) calc(16px + env(safe-area-inset-bottom, 0px)) calc(16px + env(safe-area-inset-left, 0px));
		overflow: hidden;
		background: var(--surface);
		color: var(--text);
	}
	.back {
		align-self: flex-start;
		margin-left: -8px;
	}
	.screen > :global(*:not(.back)) {
		max-width: none;
	}
</style>
