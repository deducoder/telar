<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import DatePicker from '../../../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let open = $state(false);
	let saved = $state('Elemento uno');
	let name = $state<string | null>('Elemento uno');
	let price = $state<number | null>(120);
	let day = $state<string | null>('2026-12-22');

	function save() {
		if (!name) return;
		saved = name;
		open = false;
	}
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:12px">
	<span>{saved}</span>
	<Button variant="secondary" onclick={() => (open = true)}>Editar elemento</Button>
</div>
<Dialog bind:open width={560} title="Editar elemento" closeLabel="Cerrar" onsubmit={save}>
	<Field label="Nombre" name="name" error={name ? undefined : 'Escribe un nombre'} bind:value={name} />
	<Field type="money" label="Precio" name="price" bind:value={price} />
	<DatePicker label="Disponible desde" name="from" bind:value={day} />
	{#snippet footer()}
		<Button type="submit">Guardar</Button>
	{/snippet}
</Dialog>
