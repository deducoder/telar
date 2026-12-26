<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';
	import { cities, texts } from './cities';

	const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

	let options = $state(cities.slice(0, 5));
	let searching = $state<string>();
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
