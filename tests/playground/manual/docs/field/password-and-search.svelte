<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';
	import Button from '../../../../../components/Button/Button.svelte';

	let password = $state<string | null>(null);
	let submitted = $state(false);
	const error = $derived((password ?? '').length < 8 ? 'Usa 8 caracteres o más.' : undefined);

	function send(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
	}
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Field label="Buscar" type="search" value="mural" />
	<form style="display:flex;flex-direction:column;gap:20px" onsubmit={send}>
		<Field label="Contraseña nueva" type="password" autocomplete="new-password" help="Usa 8 caracteres o más." {error} bind:value={password} oninput={() => (submitted = false)} {submitted} />
		<Button type="submit" variant="secondary">Guardar</Button>
	</form>
</div>
