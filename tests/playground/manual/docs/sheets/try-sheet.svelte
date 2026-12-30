<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let { head = false, foot = true, saving = false, inner = false, ...props }: { head?: boolean; foot?: boolean; saving?: boolean; inner?: boolean; [prop: string]: any } = $props();
	let open = $state(false);
	let alerts = $state(false);
	let name = $state('Elemento uno');
	let mail = $state(true);
	let phone = $state(false);
</script>

{#snippet header()}
	<div style="display:flex;align-items:center;gap:4px">
		<h2 style="flex:1">Editar elemento</h2>
		<IconButton label="Compartir" variant="text">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z" /></svg>
		</IconButton>
		<IconButton label="Cerrar" variant="text" onclick={() => (open = false)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
		</IconButton>
	</div>
{/snippet}
{#snippet footer()}
	{#if saving}
		<Button block busy busyLabel="Guardando">Guardar</Button>
	{:else}
		<Button block onclick={() => (open = false)}>Guardar</Button>
	{/if}
{/snippet}
<Button variant="secondary" onclick={() => (open = true)}>Editar elemento</Button>
<Sheet {...props} bind:open header={head ? header : undefined} footer={foot ? footer : undefined}>
	<Field label="Nombre" bind:value={name} />
	{#if inner}
		<List label="Más" plain>
			<ListItem label="Avisos" onclick={() => (alerts = true)} />
		</List>
	{/if}
</Sheet>
{#if inner}
	<Sheet section bind:open={alerts} title="Avisos" closeLabel="Cerrar" backLabel="Regresar">
		<Switch label="Por correo" bind:checked={mail} />
		<Switch label="Por teléfono" bind:checked={phone} />
	</Sheet>
{/if}
