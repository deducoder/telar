<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import TimePicker from '../../../../../components/TimePicker/TimePicker.svelte';

	let name = $state<string | null>('Clase de los martes');
	let time = $state<string | null>(null);
	let submitted = $state(false);
	let sent = $state('');

	function save(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		sent = time ? `Lo que recibe el producto: ${time}` : '';
	}
</script>

<form novalidate style="display:flex;flex-direction:column;gap:24px" onsubmit={save}>
	<Field label="Nombre de la clase" bind:value={name} />
	<TimePicker label="Hora de inicio" help="La hora en que empiezas." error={time ? undefined : 'Elige la hora en que empiezas.'} {submitted} bind:value={time} />
	<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px">
		<Button type="submit">Guardar</Button>
		<p class="t-help" role="status">{sent}</p>
	</div>
</form>
