<script lang="ts">
	import '../shared/hold.js';
	import { onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';

	/** The keys that open the search, as the system of the person calls them: ⌘K on a system of Apple, Ctrl K on any other. */
	let keys = $state('');
	/** A shortcut needs a keyboard to press it with: a screen with only fingers has no mouse or trackpad (the same query as the keys hint of the palette). */
	const mouse = new MediaQuery('(hover: hover) and (pointer: fine)');

	onMount(() => {
		const system = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform;
		keys = /mac|iphone|ipad|ipod/i.test(system) ? '⌘K' : 'Ctrl K';
	});
</script>

<!-- It is drawn once the script runs, so a page the server draws never says the keys of another system, and not on a touch screen -->
{#if keys && mouse.current}<kbd>{keys}</kbd>{/if}
