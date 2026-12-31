<script lang="ts">
	import BottomAction from '../../../components/BottomAction/BottomAction.svelte';

	let { theme = 'light', lines = '30' }: { theme?: string; lines?: string } = $props();
	const rows = $derived(Array.from({ length: Number(lines) }, (_, at) => at + 1));
</script>

<div class="telar" data-theme={theme}>
	<!-- A public screen with the component: the same screen as ActionBarFixture. -->
	<div class="t-screen">
		<div class="t-screen-body">
			<header class="t-pagehead"><h1>Elementos</h1></header>
			<div id="list" style="display:flex;flex-direction:column;gap:8px">
				{#each rows as row (row)}<a class="t-row" href="#{row}">Elemento {row}</a>{/each}
			</div>
		</div>
		<BottomAction label="Ver selección" href="#seleccion" />
	</div>
</div>
