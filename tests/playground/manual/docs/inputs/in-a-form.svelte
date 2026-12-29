<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import TextArea from '../../../../../components/TextArea/TextArea.svelte';

	let place = $state('Centro');
	let submitted = $state(false);

	function send(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
	}
</script>

<form style="display:flex;flex-direction:column;gap:20px" onsubmit={send}>
	<Field label="Nombre" autocomplete="name" />
	<TextArea label="Dirección" help="Calle, número y colonia." error={/\d/.test(place) ? undefined : 'Escribe la calle y el número.'} {submitted} oninput={() => (submitted = false)} bind:value={place} />
	<Button type="submit">Guardar</Button>
</form>
