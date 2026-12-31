<script lang="ts">
	import { tick } from 'svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import SidePanel from '../../../../../components/SidePanel/SidePanel.svelte';

	const items = [
		{ id: 'one', name: 'Elemento uno', price: '$120', day: '22 de diciembre' },
		{ id: 'two', name: 'Elemento dos', price: '$80', day: '23 de diciembre' },
		{ id: 'three', name: 'Elemento tres', price: '$145', day: '26 de diciembre' }
	];
	let chosen = $state<string>();
	let rows = $state<HTMLElement>();
	const item = $derived(items.find((one) => one.id === chosen));

	async function close() {
		const at = items.findIndex((one) => one.id === chosen);
		chosen = undefined;
		await tick();
		rows?.querySelectorAll('button')[at]?.focus();
	}
</script>

<div class="place">
	<div class="page" class:open={item} bind:this={rows}>
		{#each items as one (one.id)}
			<button type="button" class="t-row" aria-pressed={chosen === one.id} onclick={() => (chosen = one.id)}><span>{one.name}<small>{one.price}</small></span></button>
		{/each}
	</div>
	{#if item}
		{@const { name, price, day } = item}
		<SidePanel label="Detalle de {name}">
			{#snippet header()}
				<div class="head">
					<h2>{name}</h2>
					<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={close}>
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
					</button>
				</div>
			{/snippet}
			<dl>
				<dt>Precio</dt><dd>{price}</dd>
				<dt>Disponible desde</dt><dd>{day}</dd>
				<dt>Descripción</dt><dd>Aquí va lo que el producto quiera contar del elemento: texto, una lista o una conversación.</dd>
				<dt>Notas</dt><dd>Lo que no cabe se desplaza, y el nombre de arriba y los botones de abajo siguen a la vista.</dd>
			</dl>
			{#snippet footer()}
				<div class="t-decide">
					<Button variant="secondary" onclick={close}>Rechazar</Button>
					<Button onclick={close}>Aceptar</Button>
				</div>
			{/snippet}
		</SidePanel>
	{/if}
</div>

<style>
	.place{ container-type:inline-size;display:flex;gap:24px;height:480px;padding:16px}
	.page{ flex:1;min-width:0;display:grid;gap:12px;align-content:start}
	.page button{ border:0;width:100%;color:inherit;text-align:start;cursor:pointer}
	.page button[aria-pressed="true"]{ outline:1.5px solid var(--accent)}
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	dl{ display:grid;gap:4px;margin:0}
	dt{ font-size:13px;line-height:18px;color:var(--text-muted)}
	dd{ margin:0 0 12px}
	@container (max-width:599px){ .page.open{ display:none}}
</style>
