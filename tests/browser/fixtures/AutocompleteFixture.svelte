<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';

	let { theme = 'light', value = '', top = '0', left = '0', wide = '328', count = '9', disabled = 'false', help, error }: { theme?: string; value?: string; top?: string; left?: string; wide?: string; count?: string; disabled?: string; help?: string; error?: string } = $props();
	const names = ['Campeche', 'Ciudad de México', 'Comitán', 'Guadalajara', 'San Cristóbal de las Casas', 'San Juan Chamula', 'San Luis Potosí', 'San Miguel de Allende', 'Tuxtla Gutiérrez'];
	const options = $derived(names.slice(0, Number(count)).map((label) => ({ value: label, label })));
	// svelte-ignore state_referenced_locally
	let city = $state<string | null>(value || null);
</script>

<!-- A city of a product, `top` under the start of the page and `left` from its side, with something before and after it -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<button type="button" id="before" style="position:absolute;top:0;left:0;width:8px;height:8px;padding:0;border:0" aria-label="Antes"></button>
	<div style="width:{wide}px;max-width:100%;margin:{top}px 0 0 {left}px">
		<Autocomplete id="city" label="Ciudad" clearLabel="Quitar la ciudad" emptyLabel={(text) => `No hay ciudades con «${text}». Revisa cómo está escrita.`} countLabel={(count) => (count === 1 ? '1 ciudad' : `${count} ciudades`)} {options} {help} {error} disabled={disabled === 'true'} bind:value={city} />
		<p id="after">Lo que sigue</p>
		<button type="button" id="next">Seguir</button>
		<output id="value">{city}</output>
	</div>
</div>
