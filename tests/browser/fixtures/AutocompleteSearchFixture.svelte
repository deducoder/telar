<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';

	let { theme = 'light', top = '0', wide = '328', count = '2', search = 'true' }: { theme?: string; top?: string; wide?: string; count?: string; search?: string } = $props();
	const named = (labels: string[]) => labels.map((label) => ({ value: `id-${label}`, label }));
	// svelte-ignore state_referenced_locally
	let options = $state.raw(named(['Campeche', 'Ciudad de México', 'Comitán', 'Guadalajara', 'San Juan Chamula', 'San Luis Potosí'].slice(0, Number(count))));
	let searching = $state<string>();
	let city = $state<string | null>(null);
	const asked: string[] = [];

	// The server of a product, which answers when the test says and with what it says
	Object.assign(window, {
		asked,
		give(labels: string[], looking?: string) {
			options = named(labels);
			searching = looking;
		}
	});
</script>

<!-- A city that a product looks for, `top` under the start of the page -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div style="width:{wide}px;max-width:100%;margin:{top}px 0 0">
		<Autocomplete
			id="city"
			label="Ciudad"
			{options}
			{searching}
			onsearch={search === 'true' ? (text) => asked.push(text) : undefined}
			emptyLabel={(text) => `No hay ciudades con «${text}».`}
			countLabel={(count) => `${count} ciudades`}
			clearLabel="Quitar la ciudad"
			bind:value={city}
		/>
		<output id="value">{city}</output>
	</div>
</div>
