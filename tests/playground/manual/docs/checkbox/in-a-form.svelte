<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Checkbox from '../../../../../components/Checkbox/Checkbox.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let checked = $state(false);
	let said = $state<string>('');

	function send(event: SubmitEvent) {
		event.preventDefault();
		said = checked ? 'Listo. Recibirás el resumen.' : 'Listo, sin resumen.';
	}
</script>

<form style="display:flex;flex-direction:column;gap:24px" onsubmit={send}>
	<Field label="Nombre" autocomplete="off" />
	<Checkbox label="Quiero recibir el resumen por correo" name="resumen" bind:checked />
	<div style="display:flex;align-items:center;gap:16px">
		<Button type="submit">Guardar</Button>
		<p class="t-help" role="status">{said}</p>
	</div>
</form>
