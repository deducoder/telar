<script lang="ts">
	import { setContext, type Component } from 'svelte';
	import Shell from './Shell.svelte';
	import { INLINE_PIECES } from './inline';

	export interface Piece {
		title: string;
		board: string;
		states: string[];
	}

	let { name, piece, gallery }: { name: string; piece: Piece | undefined; gallery: Component<{ mode?: 'light' | 'dark' }> | undefined } = $props();

	let only = $state<string | undefined>();
	setContext('piece-filter', {
		get only() {
			return only;
		},
		// The pieces that go in a line keep their natural width; every other state fills the width
		inline: INLINE_PIECES.includes(name)
	});
</script>

{#if piece && gallery}
	{@const Gallery = gallery}
	<Shell eyebrow={piece.board} title={piece.title} back>
		{#snippet children(mode)}
			<div class="pills">
				<button type="button" class="t-pill" aria-pressed={only === undefined} onclick={() => (only = undefined)}>All</button>
				{#each piece.states as state (state)}
					<button type="button" class="t-pill" aria-pressed={only === state} onclick={() => (only = state)}>{state}</button>
				{/each}
			</div>
			<div class="states"><Gallery {mode} /></div>
		{/snippet}
	</Shell>
{:else}
	<Shell eyebrow="Pieces" title="Not found" back>
		{#snippet children()}
			<p class="empty">No hay una pieza llamada {name}.</p>
		{/snippet}
	</Shell>
{/if}

<style>
	/* Only the arrangement of Telar pieces: the pills slide sideways when they do not fit, and the states stack, each as wide as the page unless its piece goes in a line */
	.pills {
		display: flex;
		gap: 8px;
		overflow-x: auto;
		margin-right: -16px;
		padding-right: 16px;
	}
	.states {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.empty {
		margin: 0;
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
</style>
