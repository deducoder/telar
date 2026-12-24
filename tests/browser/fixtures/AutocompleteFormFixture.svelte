<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';

	let { theme = 'light', value = '', required = 'false' }: { theme?: string; value?: string; required?: string } = $props();
	const options = ['Campeche', 'Ciudad de México', 'Comitán', 'Guadalajara', 'San Cristóbal de las Casas', 'San Juan Chamula', 'San Luis Potosí'].map((label) => ({ value: label, label }));
	// svelte-ignore state_referenced_locally
	let city = $state<string | null>(value || null);
	/** What the form was sent with, each time. */
	let sent = $state<string[]>([]);
</script>

<!-- A city in the form of a product, which it sends -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<form
		method="post"
		onsubmit={(event) => {
			event.preventDefault();
			sent.push(JSON.stringify([...new FormData(event.currentTarget)]));
		}}
	>
		<Autocomplete id="city" label="Ciudad" name="city" {options} emptyLabel={(text) => `No hay ciudades con «${text}».`} countLabel={(count) => `${count} ciudades`} clearLabel="Quitar la ciudad" required={required === 'true'} bind:value={city} />
		<button type="submit" id="send" style="margin-top:320px">Enviar</button>
		<button type="reset" id="reset">Empezar de nuevo</button>
	</form>
	<output id="value">{city}</output>
	<output id="sent">{sent.join(' ')}</output>
</div>
