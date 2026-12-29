<script lang="ts">
	import Days from '../../../../../components/Days/Days.svelte';
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';

	const days = [
		{ short: 'Lu', name: 'Lunes' },
		{ short: 'Ma', name: 'Martes' },
		{ short: 'Mi', name: 'Miércoles' },
		{ short: 'Ju', name: 'Jueves' },
		{ short: 'Vi', name: 'Viernes' },
		{ short: 'Sá', name: 'Sábado' },
		{ short: 'Do', name: 'Domingo' }
	];
	const words = {
		none: 'Ningún día',
		all: 'Todos los días',
		range: (from: string, to: string) => `de ${from} a ${to}`,
		join: (parts: string[]) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`)
	};
	let when = $state([0, 1, 2, 3, 4]);
	let times = $state({ start: '09:00', end: '13:00' });
</script>

<div style="display:flex;flex-direction:column;gap:20px;max-width:328px">
	<Days label="Días de atención" {days} {words} bind:value={when} />
	<RangeField label="Horario de atención" type="time" step={15} bind:start={times.start} bind:end={times.end} startLabel="Desde" endLabel="Hasta" separator="a" error="La hora final no puede ir antes de la inicial." />
</div>
