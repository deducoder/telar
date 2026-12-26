<script lang="ts">
	import Meter from '../../../../../components/Meter/Meter.svelte';
</script>

<div class="t-group">
	<div class="t-line"><span>Plan actual<small>Hasta el 2 de diciembre</small></span></div>
	<div class="t-meters">
		<Meter label="Elementos" value={32} max={100} valueLabel="32 de 100" />
		<Meter label="Fotos" value={50} max={50} valueLabel="50 de 50 · lleno" />
		<Meter label="Espacios" value={7} max={30} valueLabel="7 de 30" />
	</div>
</div>
