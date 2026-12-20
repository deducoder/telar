<script lang="ts">
	import OneChoice from '../../../../../../components/OneChoice/OneChoice.svelte';

	let value = $state<string | undefined>('momento');
</script>

<OneChoice
	bind:value
	options={[
		{ value: 'momento', label: 'Al momento' },
		{ value: 'diario', label: 'Una vez al día', detail: 'Un resumen cada mañana, con lo del día anterior.' },
		{ value: 'semanal', label: 'Una vez a la semana', disabled: true, detail: 'Disponible con más de diez elementos.' }
	]}
	label="Avisos"
	placeholder="Elige una"
	doneLabel="Listo"
	closeLabel="Cerrar"
/>
