<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Slider from '../../../components/Slider/Slider.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	let one = $state(20);
	let start = $state(20);
	let end = $state(80);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Filtros" closeLabel="Cerrar">
		<Slider label="Distancia" bind:value={one} />
		<Slider range label="Precio" startLabel="Desde" endLabel="Hasta" bind:start bind:end />
		<div style="height:900px"></div>
	</Sheet>
	<output id="open">{open}</output>
	<output id="one">{one}</output>
	<output id="both">{start} {end}</output>
</div>
