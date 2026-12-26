<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';
	import { cities, texts } from './cities';
</script>

<Autocomplete label="Ciudad" options={cities} {...texts} value="Comitán" />
