<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';
	import Button from '../../../../../components/Button/Button.svelte';

	let name = $state<string | null>(null);
	let mail = $state<string | null>('correo@');
	let submitted = $state(false);
	const wrongMail = $derived(!mail ? 'Escribe tu correo.' : /^\S+@\S+\.\S+$/.test(mail) ? undefined : 'Falta el dominio del correo.');

	function save(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
	}
</script>

<form style="display:flex;flex-direction:column;gap:20px" novalidate onsubmit={save}>
	<Field label="Nombre" placeholder="Ana López" help="Como quieres que te llamemos." autocomplete="name" error={name ? undefined : 'Escribe tu nombre.'} {submitted} bind:value={name} />
	<Field label="Apodo" optional="opcional" help="Lo ven los demás." maxlength={20} count={(written, max) => `${written} de ${max}`} />
	<Field label="Correo" type="email" help="Ahí te llegan los avisos." error={wrongMail} {submitted} bind:value={mail} />
	<Field label="Folio" value="A-1024" help="Este dato no se puede cambiar." disabled />
	<Button type="submit">Guardar</Button>
</form>
