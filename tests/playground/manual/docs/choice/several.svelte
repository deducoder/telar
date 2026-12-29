<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Choice from '../../../../../components/Choice/Choice.svelte';

	let value = $state(['resumen']);
	let said = $state<string>('');

	function save(event: SubmitEvent) {
		event.preventDefault();
		said = value.length ? `Guardado: ${value.length} de 3` : 'Guardado, sin avisos';
	}
</script>

<form style="display:flex;flex-direction:column;gap:24px" onsubmit={save}>
	<Choice
		label="Avisos"
		name="avisos"
		multiple
		all="Todos"
		options={[
			{ value: 'mensajes', label: 'Mensajes nuevos' },
			{ value: 'resumen', label: 'Resumen semanal', detail: 'Cada lunes, con lo de la semana anterior.' },
			{ value: 'novedades', label: 'Novedades' }
		]}
		bind:value
	/>
	<div style="display:flex;align-items:center;gap:16px">
		<Button type="submit">Guardar</Button>
		<p class="t-help" role="status">{said}</p>
	</div>
</form>
