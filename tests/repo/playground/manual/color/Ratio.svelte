<script lang="ts">
	import { show, type Measure } from './color';

	/** A contrast: the ratio reached over its background and whether it reaches the minimum asked. */
	let { measure, mode }: { measure: Measure; mode?: string } = $props();
</script>

<span class={measure.pass ? 'pass' : 'fail'} data-ratio={measure.ratio} data-needed={measure.needed} data-pass={measure.pass} data-mode={mode}>
	{show(measure.ratio)}:1 · {measure.pass ? 'cumple' : 'no cumple'} {measure.needed}:1
</span>
