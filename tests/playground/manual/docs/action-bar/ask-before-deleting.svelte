<script lang="ts">
	import ActionBar from '../../../../../components/ActionBar/ActionBar.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';

	const EXPORT = 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z';
	const TRASH = 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z';

	let names = $state(['Contrato de renta', 'Recibo de luz', 'Factura de enero', 'Factura de febrero']);
	let chosen = $state(['Recibo de luz', 'Factura de enero']);
	let asking = $state(false);
	let box = $state<HTMLElement | undefined>(undefined);
	const actions = [
		{ label: 'Exportar', icon: EXPORT, onclick: () => (chosen = []) },
		{ label: 'Eliminar', icon: TRASH, onclick: () => (asking = true) }
	];
	const question = $derived(chosen.length === 1 ? '¿Eliminar 1 documento?' : `¿Eliminar ${chosen.length} documentos?`);

	function remove() {
		names = names.filter((name) => !chosen.includes(name));
		chosen = [];
		asking = false;
	}
</script>

<div class="box">
	<div class="scroll" bind:this={box}>
		{#each names as name (name)}
			<label class="t-row"><input type="checkbox" class="t-check" value={name} bind:group={chosen} /><span>{name}</span></label>
		{/each}
	</div>
	<ActionBar {actions} open={chosen.length > 0} label="Con lo elegido" scroller={box} />
</div>
<Dialog bind:open={asking} role="alertdialog" label={question}>
	{#snippet header()}<h2>{question}</h2>{/snippet}
	<p>No se puede deshacer.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (asking = false)}>Cancelar</Button>
			<Button variant="destructive" onclick={remove}>Eliminar</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	/* The box is the screen: the bar is fixed to it, and what scrolls is inside. */
	.box{ transform:translateZ(0);position:relative;width:100%;max-width:390px;height:400px;margin:0 auto;border-radius:var(--radius-block);overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.scroll{ display:grid;align-content:start;gap:8px;height:100%;overflow:auto;box-sizing:border-box;padding:16px}
	h2,p{ text-align:center}
	p{ margin:0;color:var(--text-muted)}
</style>
