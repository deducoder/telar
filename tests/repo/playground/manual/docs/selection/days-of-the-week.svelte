<script lang="ts">
	import Days from '../../../../../../components/Days/Days.svelte';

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
	let some = $state([1, 3]);
	let week = $state([0, 1, 2, 3, 4]);
</script>

<div style="display:flex;flex-direction:column;gap:20px;width:328px">
	<Days label="Cuándo" {days} {words} bind:value={some} />
	<Days label="Cuándo" {days} {words} bind:value={week} />
</div>
