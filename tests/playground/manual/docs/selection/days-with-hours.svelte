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
		join: (parts: string[]) => new Intl.ListFormat('es').format(parts)
	};
	let value = $state([0, 1, 2, 3, 4]);
	let hour = $state<string | null>('09:00');
</script>

<div style="display:flex;flex-direction:column;gap:20px;max-width:328px">
	<Days label="Cuándo" {days} {words} bind:value />
	<TimePicker label="A qué hora" bind:value={hour} />
</div>
