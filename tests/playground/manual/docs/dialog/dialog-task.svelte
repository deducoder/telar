<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let open = $state(false);
	let saved = $state('Elemento uno');
	let name = $state<string | null>('Elemento uno');
	let price = $state<number | null>(120);

	function save(event: SubmitEvent) {
		event.preventDefault();
		saved = name ?? '';
		open = false;
	}
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:12px">
	<span>{saved}</span>
	<Button variant="secondary" onclick={() => (open = true)}>Editar elemento</Button>
</div>
<Dialog bind:open label="Editar elemento" width={560}>
	{#snippet header()}
		<div class="head">
			<h2>Editar elemento</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<form id="editar-elemento" onsubmit={save}>
		<Field label="Nombre" name="name" required error={name ? undefined : 'Escribe un nombre'} bind:value={name} data-initial />
		<Field type="money" label="Precio" name="price" bind:value={price} />
	</form>
	{#snippet footer()}
		<div class="foot"><Button type="submit" form="editar-elemento">Guardar</Button></div>
	{/snippet}
</Dialog>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	form{ display:flex;flex-direction:column;gap:16px}
	.foot{ display:flex;justify-content:flex-end}
</style>
