<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';
	import TextArea from '../../../../../components/TextArea/TextArea.svelte';

	let open = $state(false);
	let asking = $state(false);
	let savedName = $state('Elemento uno');
	let savedNote = $state('');
	let name = $state<string | null>('');
	let note = $state<string | null>('');
	const changed = $derived((name ?? '') !== savedName || (note ?? '') !== savedNote);

	function edit() {
		name = savedName;
		note = savedNote;
		open = true;
	}
	/** Whether the sheet can close: with something not saved, the example asks first. */
	function leave() {
		asking = changed;
		return !changed;
	}
	function save(event: SubmitEvent) {
		event.preventDefault();
		savedName = name ?? '';
		savedNote = note ?? '';
		open = false;
	}
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:12px">
	<span>{savedName}</span>
	<Button variant="secondary" onclick={edit}>Editar elemento</Button>
</div>
<Sheet bind:open label="Editar elemento" beforeclose={leave}>
	{#snippet header()}
		<div class="head">
			<h2>Editar elemento</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={() => leave() && (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<form id="tarea" onsubmit={save}>
		<Field label="Nombre" name="name" required error={name ? undefined : 'Escribe un nombre'} bind:value={name} />
		<TextArea label="Nota" name="note" bind:value={note} />
	</form>
	{#snippet footer()}<Button block type="submit" form="tarea">Guardar</Button>{/snippet}
</Sheet>
<Dialog bind:open={asking} role="alertdialog" label="¿Salir sin guardar?">
	{#snippet header()}<h2>¿Salir sin guardar?</h2>{/snippet}
	<p>Se pierde lo que escribiste.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" onclick={() => (asking = false)}>Seguir editando</Button>
			<Button variant="destructive" onclick={() => ((asking = false), (open = false))}>Salir</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	form{ display:flex;flex-direction:column;gap:16px}
	p{ margin:0}
</style>
