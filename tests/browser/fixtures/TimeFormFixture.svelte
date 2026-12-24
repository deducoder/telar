<script lang="ts">
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	let { theme = 'light', value = '10:30', min, max, step = '15', cycle = '24', required = 'false' }: { theme?: string; value?: string; min?: string; max?: string; step?: string; cycle?: string; required?: string } = $props();
	// svelte-ignore state_referenced_locally
	let time = $state<string | null>(value || null);
	/** What the form was sent with, each time. */
	let sent = $state<string[]>([]);
</script>

<!-- A time in the form of a product, with something after it -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<form
		onsubmit={(event) => {
			event.preventDefault();
			sent.push(String(new FormData(event.currentTarget).get('time')));
		}}
	>
		<TimePicker id="time" label="Hora de entrega" name="time" {min} {max} step={Number(step) as 15} hourCycle={Number(cycle) as 12 | 24} required={required === 'true'} bind:value={time} />
		<button id="send">Enviar</button>
	</form>
	<output id="value">{time}</output>
	<output id="sent">{sent.join(' ')}</output>
</div>
