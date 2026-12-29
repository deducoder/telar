<script lang="ts">
	import Days from '../../../../../components/Days/Days.svelte';
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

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
	const sets: Record<string, number[]> = { all: [0, 1, 2, 3, 4, 5, 6], week: [0, 1, 2, 3, 4], some: [5, 6] };
	let value = $state(sets.week);
	/** The set that the chosen days are, whether they were touched one by one or not. */
	const set = $derived(Object.keys(sets).find((name) => sets[name].length === value.length && sets[name].every((day) => value.includes(day))) ?? '');
</script>

<div style="display:flex;flex-direction:column;gap:16px;max-width:328px">
	<OptionGroup
		label="Días juntos"
		options={[
			{ value: 'all', label: 'Todos' },
			{ value: 'week', label: 'Lu a Vi' },
			{ value: 'some', label: 'Sá y Do' }
		]}
		value={set}
		onchange={(name) => (value = sets[name])}
	/>
	<Days label="Cuándo" {days} {words} bind:value />
</div>
