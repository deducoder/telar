<script lang="ts">
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';

	let { theme = 'light', value = '2026-12-22', min, max, top = '0', left = '0', wide = '328' }: { theme?: string; value?: string; min?: string; max?: string; top?: string; left?: string; wide?: string } = $props();
	// svelte-ignore state_referenced_locally
	let day = $state<string | null>(value || null);
</script>

<!-- A day of a product, `top` under the start of the page and `left` from its side, with something after it -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div style="width:{wide}px;max-width:100%;margin:{top}px 0 0 {left}px">
		<div id="day-field"><DatePicker id="day" label="Fecha de inicio" name="day" {min} {max} bind:value={day} /></div>
		<p id="after">Lo que sigue</p>
		<button type="button" id="next">Seguir</button>
		<output id="value">{day}</output>
	</div>
</div>
