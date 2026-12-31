<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import SidePanel from '../../../../../components/SidePanel/SidePanel.svelte';
	import Table, { type Column } from '../../../../../components/Table/Table.svelte';

	const columns: Column[] = [
		{ key: 'name', label: 'Persona' },
		{ key: 'role', label: 'Puesto' },
		{ key: 'since', label: 'Desde', type: 'number' }
	];
	const people = [
		{ id: 'ana', name: 'Ana Ruiz', role: 'Diseño', since: 2021, about: 'Lleva la marca y las fotos.' },
		{ id: 'luis', name: 'Luis Mena', role: 'Ventas', since: 2024, about: 'Atiende el mostrador por la tarde.' },
		{ id: 'sofia', name: 'Sofía Paz', role: 'Taller', since: 2019, about: 'Hace las piezas de barro.' }
	];
	let current = $state('ana');
	const person = $derived(people.find((one) => one.id === current));
</script>

<div class="place"><div class="two">
	<Table title="Equipo" count="3 personas" {columns} rows={people} {current} onopen={(one) => (current = one.id)} />
	{#if person}
		{@const { name, about } = person}
		<SidePanel label="Detalle de {name}">
			{#snippet header()}
				<div class="head">
					<h2>{name}</h2>
					<IconButton label="Cerrar" variant="text" onclick={() => (current = '')}>
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
					</IconButton>
				</div>
			{/snippet}
			<p>{about}</p>
			{#snippet footer()}<Button variant="tonal">Editar</Button>{/snippet}
		</SidePanel>
	{/if}
</div></div>

<style>
	.two{ display:flex;align-items:flex-start;gap:16px;padding:16px}
	.two>:global(.t-table){ flex:1;width:auto}
	.two>:global(.t-sidepanel){ width:min(280px,50%)}
	/* With no room for both, the panel takes the place of the table */
	.place{ container-type:inline-size}
	@container (max-width:519.98px){
		.two>:global(.t-sidepanel){ width:100%}
		.two>:global(.t-table:has(+.t-sidepanel)){ display:none}
	}
	.head{ display:flex;align-items:center;justify-content:space-between;gap:8px}
	p{ margin:0;color:var(--text-muted)}
</style>
