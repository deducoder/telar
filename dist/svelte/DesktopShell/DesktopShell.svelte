<script lang="ts">
	import type { Snippet } from 'svelte';
	import AppBar from '../AppBar/AppBar.svelte';
	import '../shared/hold.js';

	interface Props {
		/** The title of the screen, in the header of the main block. */
		title: string;
		/** A page opened from another one: the arrow back at the left of the title, to `href`, read as `label`. */
		back?: { href: string; label: string };
		/** The side navigation (`SideNav`): the first block. */
		nav: Snippet;
		/** The buttons at the end of the header. */
		actions?: Snippet;
		/** The side panel (`SidePanel`), when there is one: the third block, in the page flow. */
		panel?: Snippet;
		children: Snippet;
	}

	let { title, back, nav, actions, panel, children }: Props = $props();
</script>

<div class="t-desk">
	{@render nav()}
	<div class="t-desk-main">
		<AppBar {title} {back} {actions} />
		{@render children()}
	</div>
	{#if panel}{@render panel()}{/if}
</div>
