<script lang="ts">
	import Meter from '../../../components/Meter/Meter.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- The same meters written by hand and with the component -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:24px">
	<div id="hand">
		<div class="t-meter"><span><span>Elementos</span><span>32 de 50</span></span><span class="track"><i style="width:64%"></i></span></div>
		<div class="t-meters" style="margin-top:24px">
			<div class="t-meter"><span><span>Espacios</span><span>7 de 28</span></span><span class="track"><i style="width:25%"></i></span></div>
			<div class="t-meter is-full"><span><span>Fotos</span><span>50 de 50</span></span><span class="track"><i style="width:100%"></i></span></div>
		</div>
	</div>
	<div id="piece">
		<Meter label="Elementos" value={32} max={50} valueLabel="32 de 50" />
		<div class="t-meters" style="margin-top:24px">
			<Meter label="Espacios" value={7} max={28} valueLabel="7 de 28" />
			<Meter label="Fotos" value={50} max={50} valueLabel="50 de 50" />
		</div>
	</div>
</div>
