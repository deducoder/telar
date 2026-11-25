<script lang="ts">
	import { setContext } from 'svelte';
	import { INLINE_PIECES } from '../inline';
	import type { Section } from './pieces';

	/** A piece of the board with its title and every state of its gallery, drawn live in the mode of the manual. */
	let { section, mode }: { section: Section; mode: 'light' | 'dark' } = $props();

	// The same context `PiecePage` gives its gallery: every state shows, and the pieces that go in a line keep their natural width
	setContext('piece-filter', {
		only: undefined,
		inline: INLINE_PIECES.includes(section.name)
	});
	const Gallery = $derived(section.gallery);
</script>

<section data-piece={section.name}>
	<h2>{section.piece.title}</h2>
	<div class="states"><Gallery {mode} /></div>
</section>

<style>
	/* Only the arrangement of Telar pieces: the states of a piece stack, each as wide as the page unless its piece goes in a line */
	section {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin-top: 40px;
	}
	h2 {
		margin: 0;
		font: 400 26px/34px var(--font-title);
	}
	.states {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
</style>
