<script lang="ts">
	import type { Component } from 'svelte';
	import { shareTheme } from './theme.svelte';

	/** What a page of Foundations writes, without the frame of the manual around it. It gives the page the light mode, which the frame shares with it. */
	let { Body }: { Body: Component } = $props();
	shareTheme({ mode: 'light' } as ReturnType<typeof import('./theme.svelte').playgroundTheme>);
</script>

<main><Body /></main>
