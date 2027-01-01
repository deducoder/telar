<script lang="ts">
	import { flushSync, hydrate, onMount } from 'svelte';
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';

	const options = ['Campeche', 'Comitán', 'Guadalajara'].map((label) => ({ value: label.toLowerCase(), label }));
	const props = { id: 'city', label: 'Ciudad', name: 'city', placeholder: 'Busca una ciudad', options, value: 'comitán', emptyLabel: String, countLabel: String, clearLabel: 'Quitar la ciudad' };
	let form = $state<HTMLFormElement>();

	// What the server drew arrives here, and the piece takes it over
	onMount(() => {
		const warned: string[] = [];
		let input: Element | null;
		Object.assign(window, {
			hydrated(body: string) {
				console.warn = (...said) => void warned.push(said.join(' '));
				form!.innerHTML = body;
				input = form!.querySelector('#city');
				hydrate(Autocomplete, { target: form!, props });
				flushSync();
			},
			says: () => ({ same: input === form!.querySelector('#city'), warned, selects: form!.querySelectorAll('select').length, sent: [...new FormData(form!)] })
		});
	});
</script>

<div class="telar"><form bind:this={form}></form></div>
