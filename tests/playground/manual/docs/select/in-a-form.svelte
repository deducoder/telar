<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Select from '../../../../../components/Select/Select.svelte';

	const options = [
		{ value: 'day', label: 'Cada día' },
		{ value: 'week', label: 'Cada semana' },
		{ value: 'month', label: 'Cada mes' }
	];
	let often = $state<string | null>(null);
	let sent = $state('');

	function send(event: SubmitEvent) {
		event.preventDefault();
		sent = `Se envió: ${options.find((one) => one.value === often)?.label}`;
	}
</script>

<form style="display:flex;flex-direction:column;gap:24px" onsubmit={send}>
	<Select label="Enviar el resumen" name="often" required error={often ? undefined : 'Elige cada cuándo.'} {options} bind:value={often} />
	<div style="display:flex;align-items:center;gap:16px">
		<Button type="submit">Guardar</Button>
		<p class="t-help" role="status">{sent}</p>
	</div>
</form>
