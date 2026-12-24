<script lang="ts">
	import Choice from '../../../../../components/Choice/Choice.svelte';

	let value = $state(['resumen']);
</script>

<Choice
	label="Avisos"
	multiple
	all="Todos"
	options={[
		{ value: 'mensajes', label: 'Mensajes nuevos' },
		{ value: 'resumen', label: 'Resumen semanal', detail: 'Cada lunes, con lo de la semana anterior.' },
		{ value: 'novedades', label: 'Novedades' }
	]}
	bind:value
/>
