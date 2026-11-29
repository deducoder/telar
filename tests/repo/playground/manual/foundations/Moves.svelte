<script lang="ts">
	import TokenValue from './TokenValue.svelte';

	/** Tracks that move when the person presses Mover, each with the curve and the duration of a token. Only transform and opacity change. */
	let { rows }: { rows: { name: string; curve: string; duration: string; value: string; usage: string }[] } = $props();
	let moved = $state(false);
</script>

<div class="moves" class:moved>
	{#each rows as row (row.name)}
		<div class="row" data-track={row.name} data-motion="--{row.name}" style:--given="var(--{row.curve})" style:--time="var(--{row.duration})">
			<span class="name"><code>{row.name}</code></span>
			<div class="track">
				<div class="runner"><i class="dot"></i></div>
			</div>
			<TokenValue value={row.value} />
			{#if row.usage}<span class="name" data-use>{row.usage}</span>{/if}
		</div>
	{/each}
	<button type="button" class="t-btn t-btn--secondary" aria-pressed={moved} onclick={() => (moved = !moved)}>Mover</button>
</div>

<style>
	.moves {
		display: grid;
		gap: 12px;
		justify-items: start;
	}
	.row {
		--curve: var(--given);
		display: grid;
		gap: 4px;
		width: 100%;
	}
	.name {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	.track {
		height: 24px;
		border-radius: var(--radius-pill);
		background: var(--surface-alt);
	}
	/* The runner is as wide as the track less the dot, so moving it by its own width lands the dot on the far end */
	.runner {
		width: calc(100% - 24px);
		transition:
			transform var(--time) var(--curve),
			opacity var(--time) var(--curve);
	}
	.dot {
		display: block;
		width: 24px;
		height: 24px;
		border-radius: var(--radius-pill);
		background: var(--accent);
	}
	.moved .runner {
		transform: translateX(100%);
	}
	/* Less motion: the displacement goes to 0, the bounce goes away and the change is seen as the dot fades. The durations are shortened by the tokens themselves. */
	@media (prefers-reduced-motion: reduce) {
		.row {
			--curve: var(--ease-out);
		}
		.moved .runner {
			transform: none;
			opacity: 0.35;
		}
	}
</style>
