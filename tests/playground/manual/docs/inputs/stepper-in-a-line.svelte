<script lang="ts">
	import Stepper from '../../../../../components/Stepper/Stepper.svelte';

	let brushes = $state(2);
	let gloves = $state(0);
</script>

<div class="t-group">
	<div class="t-line">
		<span>Brochas<small>Hasta 4 por persona</small></span>
		<Stepper variant="small" label="Brochas" min={0} max={4} maxText="Máximo 4" decreaseLabel="Menos" increaseLabel="Más" bind:value={brushes} />
	</div>
	<div class="t-line">
		<span>Guantes<small>Hasta 2 por persona</small></span>
		<Stepper variant="small" label="Guantes" min={0} max={2} maxText="Máximo 2" decreaseLabel="Menos" increaseLabel="Más" bind:value={gloves} />
	</div>
</div>
