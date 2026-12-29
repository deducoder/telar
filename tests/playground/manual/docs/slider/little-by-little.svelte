<script lang="ts">
	import Slider from '../../../../../components/Slider/Slider.svelte';

	let minutes = $state(45);
	let saved = $state(45);
</script>

<Slider label="Duración" min={15} max={120} step={15} valueText={(value) => `${value} min`} valuePlace="thumb" buttons bind:value={minutes} onchange={() => (saved = minutes)} />
<p class="t-help">Guardado: {saved} min</p>
