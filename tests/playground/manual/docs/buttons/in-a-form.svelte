<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let name = $state<string | null>('Viaje de verano');
	let saving = $state(false);
	let said = $state('');

	async function save(event: SubmitEvent) {
		event.preventDefault();
		said = '';
		saving = true;
		// The answer of the server
		await new Promise((ready) => setTimeout(ready, 1500));
		saving = false;
		said = 'Guardado';
	}
</script>

<form style="display:flex;flex-direction:column;gap:24px" onsubmit={save}>
	<Field label="Nombre del álbum" autocomplete="off" bind:value={name} />
	<div style="display:flex;align-items:center;gap:16px">
		<Button type="submit" busy={saving} busyLabel="Guardando">Guardar</Button>
		<p class="t-help" role="status">{said}</p>
	</div>
</form>
