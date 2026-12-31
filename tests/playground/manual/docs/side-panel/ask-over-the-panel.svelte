<script lang="ts">
	import { tick } from 'svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import SidePanel from '../../../../../components/SidePanel/SidePanel.svelte';

	let open = $state(true);
	let asking = $state(false);
	let rejected = $state(false);
	let list = $state<HTMLElement>();

	async function close() {
		open = false;
		await tick();
		list?.querySelector('button')?.focus();
	}
	function reject() {
		asking = false;
		rejected = true;
		close();
	}
</script>

<div class="place">
	<div class="page" class:open bind:this={list}>
		<List label="Solicitudes">
			<ListItem label="Solicitud uno" detail={rejected ? 'Rechazada' : 'Por revisar'} onclick={() => (open = true)} />
		</List>
	</div>
	<SidePanel bind:open label="Detalle de Solicitud uno">
		{#snippet header()}
			<div style="display:flex;align-items:center;gap:4px">
				<h2 style="flex:1">Solicitud uno</h2>
				<IconButton label="Cerrar" variant="text" onclick={close}>
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
				</IconButton>
			</div>
		{/snippet}
		<p>Dos elementos para el 22 de diciembre.</p>
		{#snippet footer()}
			<div class="t-decide">
				<Button variant="secondary" onclick={() => (asking = true)}>Rechazar</Button>
				<Button onclick={close}>Aceptar</Button>
			</div>
		{/snippet}
	</SidePanel>
</div>
<Dialog bind:open={asking} role="alertdialog" label="¿Rechazar esta solicitud?">
	{#snippet header()}<h2 style="text-align:center">¿Rechazar esta solicitud?</h2>{/snippet}
	<p style="text-align:center;color:var(--text-muted)">No se puede deshacer.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (asking = false)}>Cancelar</Button>
			<Button variant="destructive" onclick={reject}>Rechazar</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	.place{ container-type:inline-size;display:flex;gap:24px;height:280px;padding:16px}
	.page{ flex:1;min-width:0}
	p{ margin:0}
	@container (max-width:599px){ .page.open{ display:none}}
</style>
