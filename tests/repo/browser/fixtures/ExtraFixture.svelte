<script lang="ts">
	import Stepper from '../../../../components/Stepper/Stepper.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let value = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:328px">
	<div class="t-group">
		<div class="t-line">
			<span>Extra<small>+$12 · up to 2</small></span>
			<Stepper bind:value variant="small" min={0} max={2} decreaseLabel="Less" increaseLabel="More" removeLabel="Remove" maxText="Max 2" />
		</div>
	</div>
	<output id="value">{value}</output>
</div>
