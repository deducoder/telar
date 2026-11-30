<script lang="ts">
	import Stepper from '../../../../components/Stepper/Stepper.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const labels = { label: 'Cantidad', decreaseLabel: 'Quitar uno', increaseLabel: 'Agregar uno' };
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px;align-items:flex-start">
	<div data-name="normal"><Stepper {...labels} value={5} /></div>
	<div data-name="small"><Stepper {...labels} value={5} variant="small" /></div>
	<div data-name="field" style="width:200px"><Stepper {...labels} value={5} variant="field" /></div>
	<div data-name="minimum"><Stepper {...labels} value={1} min={1} /></div>
	<footer class="t-foot">
		<div class="social">
			<a href="#social" aria-label="Red del lugar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280H280v-400h160v80H360v240h80z" /></svg></a>
		</div>
	</footer>
</div>
