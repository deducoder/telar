<script lang="ts">
	import { label, type Mode, type Tone } from './color';

	/** The value of one token in one mode: its swatch, the color it takes and the value. `accent` names the accent a value belongs to. */
	let { token, mode, tone, accent }: { token: string; mode: Mode; tone: Tone; accent?: string } = $props();
</script>

<span class="tone" data-token="--{token}" data-accent={accent} data-mode={mode} data-value={tone.value}>
	{#if tone.color}<i style:background={tone.value}></i>{/if}
	<span>{#if tone.from}<b>{label(tone.from)}</b>{/if}<code>{tone.value}</code></span>
</span>

<style>
	.tone {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	span > span {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 0 8px;
	}
	b {
		font-weight: 500;
	}
	i {
		flex: none;
		width: 24px;
		height: 24px;
		border-radius: 999px;
		box-shadow: inset 0 0 0 1px var(--line-strong);
	}
</style>
