<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Checkbox from '../../../../../components/Checkbox/Checkbox.svelte';

	let checked = $state(false);
</script>

<form style="display:flex;flex-direction:column;gap:24px" onsubmit={(event) => event.preventDefault()}>
	<Checkbox label="Acepto los términos" error={checked ? undefined : 'Acepta los términos para continuar.'} bind:checked />
	<div><Button type="submit">Continuar</Button></div>
</form>
