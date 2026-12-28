<script lang="ts">
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import Popover from '../../../../../components/Popover/Popover.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let { inside = 'settings', head = false, foot = false, ...props }: { inside?: string; head?: boolean; foot?: boolean; [prop: string]: any } = $props();
	let open = $state(false);
	let stock = $state(true);
	let sold = $state(false);
	let name = $state('Lista de enero');
</script>

{#snippet header()}
	<h3>{#if inside === 'text'}Más información{:else if inside === 'field'}Cambiar nombre{:else}Filtros{/if}</h3>
	<IconButton label="Cerrar" variant="text" onclick={() => (open = false)}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
	</IconButton>
{/snippet}
{#snippet footer()}
	<div class="t-decide">
		<button type="button" class="t-btn t-btn--primary" onclick={() => (open = false)}>{#if inside === 'field'}Guardar{:else}Listo{/if}</button>
	</div>
{/snippet}
<Popover {...props} bind:open header={head ? header : undefined} footer={foot ? footer : undefined}>
	{#snippet trigger()}{#if inside === 'text'}Más información{:else if inside === 'field'}Cambiar nombre{:else}Filtros{/if}{/snippet}
	{#if inside === 'text'}
		<p>El total incluye el envío. Se cobra al confirmar.</p>
	{:else if inside === 'field'}
		<input class="t-input" aria-label="Nombre" bind:value={name} />
	{:else}
		<Switch label="En existencia" bind:checked={stock} />
		<Switch label="Agotados" bind:checked={sold} />
	{/if}
</Popover>
