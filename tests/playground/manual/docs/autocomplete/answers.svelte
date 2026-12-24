<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';
	import { cities, texts } from './cities';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Autocomplete label="Ciudad donde vives" options={cities} {...texts} error="Elige la ciudad donde vives." submitted />
	<Autocomplete label="Otra ciudad" optional="opcional" options={cities} {...texts} help="Si a veces estás en otra." value="Oaxaca" />
	<Autocomplete label="Ciudad de salida" options={cities} {...texts} help="Este dato no se puede cambiar." value="Puebla" disabled />
</div>
