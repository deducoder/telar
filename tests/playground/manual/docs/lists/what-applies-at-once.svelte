<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Select from '../../../../../components/Select/Select.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let mail = $state(true);
	let sound = $state(false);
	let summary = $state<string | null>('week');
	let tries = $state(0);
	// The first one is not saved, to see what the row says
	const error = $derived(tries === 1 ? 'No se guardó. Elige otra vez.' : undefined);
</script>

<List title="Avisos">
	<Switch label="Correo" detail="Llega aunque no abras la app" bind:checked={mail} />
	<Switch label="Sonido" detail="Al recibir un aviso" bind:checked={sound} />
	<ListItem label="Resumen" detail="Lo que pasó, en un correo" {error}>
		{#snippet end()}
			<Select
				compact
				label="Resumen"
				options={[
					{ value: 'day', label: 'Cada día' },
					{ value: 'week', label: 'Cada semana' },
					{ value: 'never', label: 'Nunca' }
				]}
				{error}
				bind:value={summary}
				onchange={() => (tries += 1)}
			/>
		{/snippet}
	</ListItem>
</List>
