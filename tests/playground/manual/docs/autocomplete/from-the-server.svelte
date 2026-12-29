<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';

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

	const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

	let options = $state(cities.slice(0, 5));
	let searching = $state<string | undefined>(undefined);
	let waiting: ReturnType<typeof setTimeout> | undefined;

	/** Stands for the server of a product: it waits for a pause in what is typed, and answers a moment later. */
	function search(text: string) {
		clearTimeout(waiting);
		searching = 'Buscando ciudades…';
		waiting = setTimeout(() => {
			options = cities.filter((one) => plain(one.label).includes(plain(text)));
			searching = undefined;
		}, 700);
	}
	$effect(() => () => clearTimeout(waiting));
</script>

<Autocomplete label="Ciudad" {options} {searching} onsearch={search} {...texts} />
