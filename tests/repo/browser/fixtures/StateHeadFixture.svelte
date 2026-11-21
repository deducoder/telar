<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const CLOUD = 'M790-56 414-434q-47 11-87.5 33T254-346l-84-86q32-32 69-56t79-42l-90-90q-41 21-76.5 46.5T84-516L0-602q32-32 66.5-57.5T140-708l-84-84 56-56 736 736-58 56Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	<div class="t-statehead" id="head">
		<span class="ico"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOUD} /></svg></span>
		<h1>Sin conexión</h1>
		<p>Vuelve cuando tengas señal.</p>
	</div>
	<div class="t-steps" id="steps"><span>Paso</span></div>
</div>
