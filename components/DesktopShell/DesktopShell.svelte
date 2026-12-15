<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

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

	const ARROW = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';

	let { title, back, nav, actions, panel, children }: Props = $props();
</script>

<div class="t-desk">
	{@render nav()}
	<div class="t-desk-main">
		<div class="t-desk-head">
			{#if back}<a class="t-iconbtn" href={back.href} aria-label={back.label}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg></a>{/if}
			<h1>{title}</h1>
			{#if actions}{@render actions()}{/if}
		</div>
		{@render children()}
	</div>
	{#if panel}{@render panel()}{/if}
</div>
