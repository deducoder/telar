<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Menu from '../../../../../components/Menu/Menu.svelte';

	const rows = ['Elemento uno', 'Elemento dos', 'Elemento tres'];
	const items = [
		{ value: 'edit', label: 'Editar' },
		{ value: 'copy', label: 'Duplicar' },
		{ value: 'remove', label: 'Eliminar', danger: true, separated: true }
	];
	let done = $state('');
	const said: Record<string, string> = { edit: 'Editar', copy: 'Duplicar', remove: 'Eliminar' };
</script>

<List label="Elementos">
	{#each rows as row (row)}
		<ListItem label={row} detail="Sección uno">
			{#snippet end()}
				<Menu {items} label="Opciones de {row}" triggerClass="t-iconbtn t-iconbtn--plain" onselect={(value) => (done = `${said[value]}: ${row}`)}>
					{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}
				</Menu>
			{/snippet}
		</ListItem>
	{/each}
</List>
<span class="t-help" role="status">{done}</span>
