<script lang="ts">
	import MultiChoice from '../../../../../../components/MultiChoice/MultiChoice.svelte';

	let value = $state(['pedidos', 'resumen']);
</script>

<MultiChoice
	bind:value
	options={[
		{ value: 'pedidos', label: 'Pedidos nuevos' },
		{ value: 'resumen', label: 'Resumen semanal', detail: 'Cada lunes, con lo de la semana anterior.' },
		{ value: 'mensajes', label: 'Mensajes', disabled: true, detail: 'Actívalos primero en tu cuenta.' },
		{ value: 'novedades', label: 'Novedades' }
	]}
	label="Avisos"
	summary={(chosen) => (chosen.length ? chosen.map((option) => option.label).join(', ') : 'Ninguno')}
	count={(chosen, total) => `${chosen} de ${total}`}
	doneLabel="Listo"
	closeLabel="Cerrar"
/>
