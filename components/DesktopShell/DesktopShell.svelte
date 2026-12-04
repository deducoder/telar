<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/** The title of the screen, in the header of the main block. */
		title: string;
		/** The side navigation (`SideNav`): the first block. */
		nav: Snippet;
		/** The buttons at the end of the header. */
		actions?: Snippet;
		/** The side panel (`SidePanel`), when there is one: the third block, in the page flow. */
		panel?: Snippet;
		children: Snippet;
	}

	let { title, nav, actions, panel, children }: Props = $props();
</script>

<div class="t-desk">
	{@render nav()}
	<div class="t-desk-main">
		<div class="t-desk-head">
			<h1>{title}</h1>
			{#if actions}{@render actions()}{/if}
		</div>
		{@render children()}
	</div>
	{#if panel}{@render panel()}{/if}
</div>
