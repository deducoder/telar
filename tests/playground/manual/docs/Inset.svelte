<script lang="ts">
	import type { Snippet } from 'svelte';
	import { stayInPlace } from '../place';

	/** Where an example is drawn, inside its box and apart from the frame of it: a box of its own in the color of the page, or of the mode it is given, which never paints the frame. */
	let { theme, wide = false, tall, screen, drawn = false, children }: { theme?: 'light' | 'dark'; /** What it draws takes the whole box. */ wide?: boolean; /** The room it keeps for what it draws, whatever that measures now. */ tall?: number; /** The height of the screen it draws: the box is that screen, and what is fixed to it stays in the box. */ screen?: number; /** It holds the window of a piece that is drawn open, which takes it whole. */ drawn?: boolean; children: Snippet } = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (it only keeps the links of the example from leaving the page; the keys of a link reach it as a click) -->
<div class="inset telar" class:screen={screen !== undefined} class:drawn style:height={screen && `${screen}px`} data-stage data-theme={theme} onclick={stayInPlace}>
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
	.inset > div:has(> :global(:is(.t-select--compact, .t-tipwrap, .t-tipped, .t-avatar, .t-avatars, .t-badge, .t-chip, .t-chips, .t-qrtile, .t-btn, .t-link, .t-file--compact):only-child)),
	.inset > div:has(> :global(p:only-child > .t-link)),
	.inset > div:has(> :global(:is(.t-btn, .t-iconbtn, .t-badge):first-child + [role="status"]:last-child)),
	.inset > div:has(> :global(.t-stepper)),
	.inset > div:has(> :global(div:only-child > .t-popover-wrap)) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
	}
	/* What opens downward starts at the top of its room: its title stays under the finger that touches it */
	.inset > div.tall:has(> :global(.t-disc-s:only-child)) {
		align-items: start;
	}
	.inset > div > :global(.t-imgwrap:only-child) {
		margin-inline: auto;
	}
	@media (max-width: 719px) {
		.inset {
			padding: 28px 16px;
		}
	}
	.inset.screen {
		display: block;
		box-sizing: border-box;
		padding: 0;
		overflow: hidden;
		transform: translateZ(0);
		/* Around it: what is fixed at its foot would cover a line drawn inside */
		box-shadow: 0 0 0 1px var(--line);
	}
	.inset.screen > div {
		max-width: none;
		height: 100%;
	}
	.inset.drawn {
		display: block;
		padding: 0;
		overflow: hidden;
		container-type: inline-size;
		/* Around it: its window would cover a line drawn inside */
		box-shadow: 0 0 0 1px var(--line);
	}
	.inset.drawn > div {
		max-width: none;
	}
	/* The screen is as wide and as tall as its box, not as the window */
	.inset.screen > div > :global(.t-screen) {
		max-width: none;
		min-height: 100%;
	}
</style>
