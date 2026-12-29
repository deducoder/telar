<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';
	import Button from '../../../../../components/Button/Button.svelte';

	const cities = [
		{ value: 'comitan', label: 'Comitán' },
		{ value: 'merida', label: 'Mérida' },
		{ value: 'oaxaca', label: 'Oaxaca' },
		{ value: 'puebla', label: 'Puebla' },
		{ value: 'san-juan', label: 'San Juan Chamula' },
		{ value: 'san-luis', label: 'San Luis Potosí' },
		{ value: 'tijuana', label: 'Tijuana' }
	];
	const texts = {
		emptyLabel: (text: string) => `No hay ciudades con «${text}». Revisa cómo está escrita.`,
		countLabel: (count: number) => (count === 1 ? '1 ciudad' : `${count} ciudades`),
		clearLabel: 'Quitar la ciudad'
	};
	let from = $state<string | null>('puebla');
	let to = $state<string | null>('oaxaca');
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Autocomplete label="Ciudad de salida" options={cities} {...texts} bind:value={from} />
	<Autocomplete label="Ciudad de llegada" options={cities} {...texts} bind:value={to} />
	<div class="t-add">
		<Button variant="text" small onclick={() => ([from, to] = [to, from])}>Cambiar una por otra</Button>
	</div>
</div>
