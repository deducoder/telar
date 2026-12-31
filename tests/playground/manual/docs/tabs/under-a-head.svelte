<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Tabs from '../../../../../components/Tabs/Tabs.svelte';

	const tabs = [
		{ label: 'Pendientes', content: pending },
		{ label: 'Hechas', content: done }
	];
</script>

{#snippet pending()}
	<List label="Tareas pendientes">
		<ListItem label="Lavar brochas" detail="Hoy" />
		<ListItem label="Pedir pintura azul" detail="Viernes" />
	</List>
{/snippet}

{#snippet done()}
	<List label="Tareas hechas">
		<ListItem label="Medir el muro" detail="Lunes" />
		<ListItem label="Trazar el boceto" detail="Martes" />
	</List>
{/snippet}

<div style="display:flex;flex-direction:column;gap:12px">
	<AppBar title="Mural del centro" />
	<Tabs label="Tareas del proyecto" {tabs} />
</div>
