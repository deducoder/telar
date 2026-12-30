<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	const all = ['Cuaderno', 'Lápiz', 'Pluma', 'Regla'];
	let text = $state('');
	let added = $state<string[]>([]);
	const found = $derived([...all, ...added].filter((one) => one.toLowerCase().includes((text ?? '').toLowerCase())));
	const actions = [{ label: 'Agregar', icon: 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z', onclick: () => added.push(`Artículo ${added.length + 1}`) }];
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<AppBar title="Inventario" subtitle="Lo que hay hoy en el almacén." {actions} />
	<Field label="Buscar" type="search" bind:value={text} />
	<div class="t-stack">
		{#each found as one (one)}<div class="t-row"><span>{one}</span></div>{:else}<p class="t-help">No hay nada con ese nombre.</p>{/each}
	</div>
</div>
