<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import DatePicker from '../../../../../components/DatePicker/DatePicker.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let name = $state<string | null>('Curso de invierno');
	let day = $state<string | null>(null);
	let submitted = $state(false);
	let sent = $state('');

	function save(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		sent = day ? `Lo que recibe el producto: ${day}` : '';
	}
</script>

<form novalidate style="display:flex;flex-direction:column;gap:24px" onsubmit={save}>
	<Field label="Nombre del curso" bind:value={name} />
	<DatePicker label="Primer día" help="El día en que empiezas." error={day ? undefined : 'Elige el día en que empiezas.'} {submitted} bind:value={day} />
	<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px">
		<Button type="submit">Guardar</Button>
		<p class="t-help" role="status">{sent}</p>
	</div>
</form>
