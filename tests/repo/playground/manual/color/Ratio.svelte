<script lang="ts">
	import { show, type Measure } from './color';

	/** A contrast as a badge: the ratio reached and whether it reaches the minimum asked, which is also said to who does not see the mark. */
	let { measure, mode }: { measure: Measure; mode?: string } = $props();
</script>

<span class="ratio {measure.pass ? 'pass' : 'fail'}" data-ratio={measure.ratio} data-needed={measure.needed} data-pass={measure.pass} data-mode={mode}><span aria-hidden="true">{measure.pass ? '✓ ' : '✕ '}</span>{show(measure.ratio)}:1<span class="sr">{` ${measure.pass ? 'cumple' : 'no cumple'} ${measure.needed}:1`}</span></span>

<style>
	.ratio {
		position: relative;
		display: inline-block;
		padding: 2px 9px;
		border: 1px solid currentColor;
		border-radius: 999px;
		font: 500 13px/18px var(--font-text);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.pass {
		color: var(--success);
	}
	.fail {
		color: var(--danger);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
