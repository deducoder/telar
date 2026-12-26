<script lang="ts">
	import Stepper from '../../../components/Stepper/Stepper.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const labels = { decreaseLabel: 'Menos', increaseLabel: 'Más', min: 1, max: 10 };
</script>

<!-- A stepper with its name in a form of a phone: checked, wrong and as a field -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:20px">
	<div id="ok"><Stepper {...labels} value={2} label="Personas" success="Hay lugar." /></div>
	<div id="wrong"><Stepper {...labels} value={4} label="Personas" error="Solo quedan 2 lugares." /></div>
	<div id="mine" class="t-field"><span class="t-label">Personas</span><Stepper {...labels} value={2} /></div>
	<div id="unnamed"><Stepper {...labels} variant="field" value={10} rangeText="De 1 a 10." /></div>
	<div id="field"><Stepper {...labels} variant="field" value={2} label="Personas" success="Hay lugar." /></div>
</div>
