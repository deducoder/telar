<script lang="ts">
	import type { Snippet } from 'svelte';
	import AppBar from '../AppBar/AppBar.svelte';
	import '../shared/hold.js';

	interface Props {
		/** The title of the screen, in the header of the main block. */
		title: string;
		/** One sentence under the title. */
		subtitle?: string;
		/** The state of what the screen shows, beside its title: a `Badge`. */
		status?: Snippet;
		/** A page opened from another one: the way back over the title, to `href`, read as `label`; `name` is the place alone, which is what is written. */
		back?: { href: string; label: string; name?: string };
		/** The side navigation (`SideNav`): the first block. */
		nav: Snippet;
		/** The buttons at the end of the header. A list, the main one first, or your own. */
		actions?: { label: string; icon: string; onclick?: () => void; href?: string }[] | Snippet;
		/** The name of the button that opens the menu, when `actions` is a list. */
		moreLabel?: string;
		/** The name of the buttons of that list as a group, when there are two or more. */
		actionsLabel?: string;
		/** The side panel (`SidePanel`), when there is one: the third block, in the page flow. */
		panel?: Snippet;
		/** While the content scrolls, the head leaves a line at the top with the title and its buttons: the main block is what scrolls. */
		sticky?: boolean;
		children: Snippet;
	}

	let { title, subtitle, status, back, nav, actions, moreLabel, actionsLabel, sticky = false, panel, children }: Props = $props();
</script>

<div class="t-desk">
	{@render nav()}
	<div class="t-desk-main">
		<AppBar {title} {subtitle} {status} {back} {actions} {moreLabel} {actionsLabel} {sticky} />
		{@render children()}
	</div>
	{#if panel}{@render panel()}{/if}
</div>
