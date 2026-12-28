<script lang="ts">
	import type { Snippet } from 'svelte';
	import { stayInPlace } from '../place';

	/** Where an example is drawn, inside its box and apart from the frame of it: a box of its own in the color of the page, or of the mode it is given, which never paints the frame. */
	let { theme, wide = false, tall, children }: { theme?: 'light' | 'dark'; /** What it draws takes the whole box. */ wide?: boolean; /** The room it keeps for what it draws, whatever that measures now. */ tall?: number; children: Snippet } = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (it only keeps the links of the example from leaving the page; the keys of a link reach it as a click) -->
<div class="inset telar" data-stage data-theme={theme} onclick={stayInPlace}>
	<div class:wide class:tall style:min-height={tall && `${tall}px`}>{@render children()}</div>
</div>

<style>
	/* It carries `telar` for its mode, which in the manual is as tall as the window */
	.inset.telar {
		min-height: 0;
	}
	.inset {
		display: grid;
		align-items: center;
		min-width: 0;
		margin: 12px;
		padding: 32px 24px;
		border-radius: calc(var(--radius-block) - 12px);
		box-shadow: inset 0 0 0 1px var(--line);
		background: var(--surface);
		color: var(--text);
	}
	.inset > div {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		max-width: 560px;
		margin: 0 auto;
	}
	.inset > div.wide {
		max-width: none;
	}
	.inset > div.tall {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
	}
	/* A piece as wide as what it says, alone in its example, goes in the middle of its box */
	.inset > div:has(> :global(:is(.t-select--compact, .t-tipwrap, .t-tipped, .t-avatar, .t-avatars, .t-chip, .t-chips):only-child)),
	.inset > div:has(> :global(div:only-child > .t-popover-wrap)) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
	}
	.inset > div > :global(.t-imgwrap:only-child) {
		margin-inline: auto;
	}
	@media (max-width: 719px) {
		.inset {
			padding: 28px 16px;
		}
	}
</style>
