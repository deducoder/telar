<script lang="ts">
	import Slider from '../../../../../components/Slider/Slider.svelte';

	let volume = $state(60);
	let speed = $state(1);
</script>

<div class="t-stack" style="gap:24px">
	<Slider size="small" label="Volumen" type="percent" buttons bind:value={volume} />
	<Slider size="small" label="Velocidad" values={[0.5, 1, 1.5, 2]} valueText={(value) => `${value}×`} marks bind:value={speed} />
</div>
