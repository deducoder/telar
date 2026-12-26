<script lang="ts">
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	let { theme = 'light', value = '10:30', min, max, step = '1', cycle = '24', optional, help, top = '0', left = '0', wide = '328' }: { theme?: string; value?: string; min?: string; max?: string; step?: string; cycle?: string; optional?: string; help?: string; top?: string; left?: string; wide?: string } = $props();
	// svelte-ignore state_referenced_locally
	let time = $state<string | null>(value || null);
	const offered = $derived(Number(step) as 1 | 5 | 10 | 15 | 20 | 30);
	const hourCycle = $derived(Number(cycle) as 12 | 24);
</script>

<!-- A time of a product, `top` under the start of the page and `left` from its side, with something after it -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div style="width:{wide}px;max-width:100%;margin:{top}px 0 0 {left}px">
		<div id="time-field"><TimePicker id="time" label="Hora de entrega" name="time" {min} {max} step={offered} {hourCycle} {optional} {help} bind:value={time} /></div>
		<p id="after">Lo que sigue</p>
		<button type="button" id="next">Seguir</button>
		<output id="value">{time}</output>
	</div>
</div>
