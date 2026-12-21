<script lang="ts">
	import '../shared/hold.js';
	import { onMount } from 'svelte';

	/** The keys that open the search, as the system of the person calls them: ⌘K on a system of Apple, Ctrl K on any other. */
	let keys = $state('');

	onMount(() => {
		const system = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform;
		keys = /mac|iphone|ipad|ipod/i.test(system) ? '⌘K' : 'Ctrl K';
	});
</script>

<!-- It is drawn once the script runs, so a page the server draws never says the keys of another system -->
{#if keys}<kbd>{keys}</kbd>{/if}
