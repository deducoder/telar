<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';

	let { inside = 'question', head = true, foot = true, ...props }: { inside?: string; head?: boolean; foot?: boolean; [prop: string]: any } = $props();
	let open = $state(false);
	let name = $state('Elemento uno');
</script>

{#snippet header()}
	{#if inside === 'question'}
		<h2 style="text-align:center">¿Eliminar este elemento?</h2>
	{:else}
		<div style="display:flex;align-items:center;gap:4px">
			<h2 style="flex:1">Editar elemento</h2>
			<IconButton label="Cerrar" variant="text" onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</IconButton>
		</div>
	{/if}
{/snippet}
{#snippet footer()}
	{#if inside === 'question'}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (open = false)}>Cancelar</Button>
			<Button variant="destructive" onclick={() => (open = false)}>Eliminar</Button>
		</div>
	{:else}
		<div style="display:flex;justify-content:flex-end">
			<Button onclick={() => (open = false)}>Guardar</Button>
		</div>
	{/if}
{/snippet}
<Button variant="secondary" onclick={() => (open = true)}>Abrir diálogo</Button>
<Dialog {...props} bind:open header={head ? header : undefined} footer={foot ? footer : undefined}>
	{#if inside === 'question'}
		<p style="margin:0;text-align:center;color:var(--text-muted)">No se puede deshacer.</p>
	{:else}
		<Field label="Nombre" bind:value={name} data-initial />
	{/if}
</Dialog>
