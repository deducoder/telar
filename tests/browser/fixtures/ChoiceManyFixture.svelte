<script lang="ts">
	import Choice from '../../../components/Choice/Choice.svelte';

	let { theme = 'light', submitted = '' }: { theme?: string; submitted?: string } = $props();
	const names = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve'];
	const options = names.map((label, i) => ({ value: `v${i + 1}`, label, disabled: i === 8 }));
	let one = $state<string | null>('v2');
	let several = $state(['v1', 'v3', 'v9']);
	let missing = $state<string | null>(null);
	let sends = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px" onsubmit={(event) => (event.preventDefault(), (sends += 1))}>
		<div id="one"><Choice label="Estado" {options} name="estado" bind:value={one} /></div>
		<div id="several"><Choice label="Zonas" {options} multiple all="Todas" name="zonas" bind:value={several} /></div>
		<div id="missing"><Choice label="Ciudad" {options} name="ciudad" error="Elige una ciudad." submitted={!!submitted} bind:value={missing} /></div>
		<button type="submit" class="t-btn" id="send">Guardar</button>
	</form>
	<output id="value">{JSON.stringify([one, several, missing])}</output><output id="sends">{sends}</output>
</div>
