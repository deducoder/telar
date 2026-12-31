<script lang="ts">
	import { tick } from 'svelte';
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import SidePanel from '../../../../../components/SidePanel/SidePanel.svelte';

	let open = $state(true);
	let list = $state<HTMLElement>();

	async function close() {
		open = false;
		await tick();
		list?.querySelector('button')?.focus();
	}
</script>

<div class="place">
	<div class="page" class:open bind:this={list}>
		<List label="Personas">
			<ListItem label="Ana Ruiz" detail="Clienta desde enero" onclick={() => (open = true)} />
		</List>
	</div>
	<SidePanel bind:open label="Detalle de Ana Ruiz">
		{#snippet header()}
			<div style="display:flex;align-items:center;gap:12px">
				<Avatar name="Ana Ruiz" decorative />
				<h2 style="flex:1;min-width:0">Ana Ruiz</h2>
				<IconButton label="Cerrar" variant="text" onclick={close}>
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
				</IconButton>
			</div>
		{/snippet}
		<List label="Datos" plain>
			<ListItem label="Teléfono" value="55 5555 0100" />
			<ListItem label="Última compra" value="12 de enero" />
			<ListItem label="Compras" value="8" />
		</List>
	</SidePanel>
</div>

<style>
	.place{ container-type:inline-size;display:flex;gap:24px;height:320px;padding:16px}
	.page{ flex:1;min-width:0}
	@container (max-width:599px){ .page.open{ display:none}}
</style>
