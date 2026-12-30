<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import SummaryBar from '../../../../../components/SummaryBar/SummaryBar.svelte';
	import TabScreen from '../../../../../components/TabScreen/TabScreen.svelte';

	let { chosen = false, current = 0, ...props }: { chosen?: boolean; current?: number; [prop: string]: any } = $props();
</script>

<!-- The box stands for the window: what is fixed in the screen stays in it, and it scrolls like the page -->
<div style="transform:translateZ(0);overflow:hidden;height:420px;width:100%;background:var(--surface)">
	<div style="height:100%;overflow:auto">
		{#if chosen}
			<TabScreen {current} onselect={(index: number) => (current = index)} {...props}>
			<List label="Elementos">
				<ListItem label="Elemento uno" detail="Una descripción corta" href="#uno" />
				<ListItem label="Elemento dos" detail="Una descripción corta" href="#dos" />
				<ListItem label="Elemento tres" detail="Una descripción corta" href="#tres" />
				<ListItem label="Elemento cuatro" detail="Una descripción corta" href="#cuatro" />
				<ListItem label="Elemento cinco" detail="Una descripción corta" href="#cinco" />
				<ListItem label="Elemento seis" detail="Una descripción corta" href="#seis" />
			</List>
				{#snippet summary()}
					<SummaryBar visible title="2 elementos" detail="$240.00" actionLabel="Continuar" />
				{/snippet}
			</TabScreen>
		{:else}
			<TabScreen {current} onselect={(index: number) => (current = index)} {...props}>
			<List label="Elementos">
				<ListItem label="Elemento uno" detail="Una descripción corta" href="#uno" />
				<ListItem label="Elemento dos" detail="Una descripción corta" href="#dos" />
				<ListItem label="Elemento tres" detail="Una descripción corta" href="#tres" />
				<ListItem label="Elemento cuatro" detail="Una descripción corta" href="#cuatro" />
				<ListItem label="Elemento cinco" detail="Una descripción corta" href="#cinco" />
				<ListItem label="Elemento seis" detail="Una descripción corta" href="#seis" />
			</List>
			</TabScreen>
		{/if}
	</div>
</div>

