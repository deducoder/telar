<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';
	import Button from '../../../../../components/Button/Button.svelte';

	let code = $state<string | null>(null);
	let error = $state<string | undefined>(undefined);
	let checking = $state<string | undefined>(undefined);
	let success = $state<string | undefined>(undefined);
	let submitted = $state(false);
	let waiting: ReturnType<typeof setTimeout>;

	function check() {
		submitted = true;
		success = undefined;
		error = code ? undefined : 'Escribe el código.';
		if (error) return;
		checking = 'Revisando el código…';
		// The answer of the server
		waiting = setTimeout(() => {
			checking = undefined;
			if (code === 'MURAL-27') success = 'Tienes 10 % de descuento.';
			else error = 'Ese código no existe.';
		}, 1200);
	}

	/** What was said is about another code: it goes, and what was being checked is no longer waited for. */
	function changed() {
		clearTimeout(waiting);
		error = checking = success = undefined;
		submitted = false;
	}
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Field label="Código de descuento" help="Viene en tu invitación. Prueba MURAL-27." autocomplete="off" oninput={changed} {error} {checking} {success} {submitted} bind:value={code} />
	<Button variant="secondary" onclick={check}>Revisar</Button>
</div>
