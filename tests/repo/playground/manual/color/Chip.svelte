<script lang="ts">
	import type { Snippet } from 'svelte';
	import { label, modes, type Mode, type Tone } from './color';

	/** What one half of the chip shows: how it is painted, and the value it is about with the color that value takes. */
	export interface Half {
		background: string;
		color: string;
		tone: Tone;
	}

	/** A color compared in both modes: light and dark side by side, each painted with its values and with the same sample. */
	let { token, halves, sample, valueless = false }: { token: string; halves: Record<Mode, Half>; sample: Snippet<[Mode]>; valueless?: boolean } = $props();
	const names = { light: 'Claro', dark: 'Oscuro' };
</script>

<div class="chip">
	{#each modes as mode (mode)}
		{@const half = halves[mode]}
		<div class="half" class:tone={!valueless} data-token="--{token}" data-mode={mode} data-value={half.tone.value} style:background={half.background} style:color={half.color}>
			<span class="mode">{names[mode]}</span>
			<div class="sample">{@render sample(mode)}</div>
			{#if !valueless}<span class="value">{#if half.tone.from}<b>{label(half.tone.from)}</b>{/if}<code>{half.tone.value}</code></span>{/if}
		</div>
	{/each}
</div>

<style>
	.chip {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 22px;
	}
	.half {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 6px;
		min-width: 0;
		min-height: 108px;
		padding: 10px 12px;
	}
	.mode {
		font: 500 12px/16px var(--font-text);
	}
	.sample {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 40px;
	}
	.value {
		font-size: 13px;
		line-height: 18px;
		overflow-wrap: anywhere;
	}
	b {
		margin-right: 6px;
		font-weight: 500;
	}
</style>
