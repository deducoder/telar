<script lang="ts">
	import Days from '../../../../../components/Days/Days.svelte';
	import Disclosure from '../../../../../components/Disclosure/Disclosure.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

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
	let name = $state('Taller de dibujo');
	let chosen = $state([0, 1, 2, 3, 4, 5, 6]);
	const summary = $derived(chosen.length === 7 ? 'Todos' : chosen.map((day) => days[day].short).join(', ') || 'Ninguno');
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<Field label="Nombre" bind:value={name} />
	<Disclosure title="Días" {summary}>
		<Days label="Cuándo se repite" {days} {words} bind:value={chosen} />
	</Disclosure>
</div>
