<script lang="ts">
	import Slider from '../../../../../components/Slider/Slider.svelte';

	let light = $state(20);
</script>

<Slider label="Brillo" min={-50} max={50} step={5} origin={0} marks={[0]} startText="Más oscuro" endText="Más claro" bind:value={light} />
