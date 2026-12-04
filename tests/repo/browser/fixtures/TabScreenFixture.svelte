<script lang="ts">
	let { theme = 'light', lines = '3', summary = '', short = '' }: { theme?: string; lines?: string; summary?: string; short?: string } = $props();
	const rows = $derived(Array.from({ length: Number(lines) }, (_, at) => at + 1));
	const icon = 'M200-200h560v-560H200v560Z';
</script>

<!-- A tab screen built with the classes only: what a product without the component writes. -->
<div class="telar" data-theme={theme}>
	<div class="t-screen" id="screen">
		<div class="t-screen-body">
			<header class="t-pagehead t-pagehead--tab" id="head"><h1>Elementos</h1><button type="button" class="t-iconbtn" aria-label="Crear">+</button></header>
			{#if short}
				<p id="only">Todavía no hay elementos.</p>
			{:else}
				<div id="filters" style="display:flex;gap:8px"><button type="button" class="t-pill" aria-pressed="true">Todos</button><button type="button" class="t-pill" aria-pressed="false">Activos</button></div>
				<div id="list" style="display:flex;flex-direction:column;gap:8px">
					{#each rows as row (row)}<a class="t-row" href="#{row}">Elemento {row}</a>{/each}
				</div>
			{/if}
		</div>
		{#if summary}
			<div class="t-sumbar-wrap" id="summary"><div class="t-sumbar"><span class="t-sumbar-t"><b>2 elementos</b></span><button type="button" class="t-btn t-btn--primary">Continuar</button></div></div>
		{/if}
		<div class="t-tabbar-wrap" id="bar">
			<nav class="t-tabbar" aria-label="Principal" style="--tabs:3;--shown:0">
				<span class="t-tabbar-ind"></span>
				{#each ['Inicio', 'Elementos', 'Cuenta'] as tab, at (tab)}<a href="#{tab}" aria-current={at === 1 ? 'page' : undefined}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg><span>{tab}</span></a>{/each}
			</nav>
		</div>
	</div>
</div>
