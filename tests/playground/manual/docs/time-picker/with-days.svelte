<script lang="ts">
	import Days from '../../../../../components/Days/Days.svelte';
	import TimePicker from '../../../../../components/TimePicker/TimePicker.svelte';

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
	let when = $state([1, 3]);
	let time = $state<string | null>('17:30');
</script>

<div style="display:flex;flex-direction:column;gap:20px;max-width:328px">
	<Days label="Días de la clase" {days} {words} bind:value={when} />
	<TimePicker label="Hora de la clase" step={15} bind:value={time} />
</div>
