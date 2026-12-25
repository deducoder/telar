<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';
	import { cities, texts } from './cities';

	let city = $state<string | null>(null);
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Autocomplete label="Ciudad" help="La ciudad donde vives." options={cities} {...texts} bind:value={city} />
	<span class="t-help">Lo que recibe el producto: {city ?? 'nada'}</span>
</div>
