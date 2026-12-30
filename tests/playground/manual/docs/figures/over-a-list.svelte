<script lang="ts">
	import Figures from '../../../../../components/Figures/Figures.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Figures
		label="Registros de hoy"
		items={[
			{ label: 'Registros', value: '86', change: '12 más que ayer' },
			{ label: 'Bajas', value: '3', change: '2 menos que ayer' }
		]}
	/>
	<List label="Últimos registros">
		<ListItem label="Elemento uno" detail="10:41" href="#" />
		<ListItem label="Elemento dos" detail="10:38" href="#" />
	</List>
</div>
