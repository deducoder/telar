<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';

	let { theme = 'light', options = '6', href }: { theme?: string; options?: string; href?: string } = $props();
	const items = $derived(['Editar', 'Duplicar', 'Compartir', 'Pausar', 'Mover', 'Archivar'].slice(0, Number(options)).map((label) => ({ value: label, label })));
</script>

<!-- A card of a fixed height whose content does not fit, with a block that reaches its edges, and two written by hand, one as before `t-card-clip` and one with it -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:390px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
	<div id="full">
		<Card fixed title="Taller de dibujo" detail="Sábados, 10:00" {href}>
			{#snippet options()}<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" {items}>{#snippet trigger()}⋮{/snippet}</Menu>{/snippet}
			<div id="bleed" style="flex:none;height:300px;margin:0 -20px;background:var(--tint-teja)"></div>
		</Card>
	</div>
	<article class="t-card t-card--act t-card--fixed" id="old" style="margin-top:120px">
		<div class="t-card-head">
			<div><h4>Solicitud 7F3K</h4><span>10:41 · hace 2 min</span></div>
			<div style="position:relative;display:inline-block">
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Opciones" aria-expanded="true">⋮</button>
				<div class="t-menu-wrap" style="width:max-content;top:calc(100% + 8px)"><span class="t-menu-shadow"></span><div class="t-menu" role="menu"><span class="t-menu-fill"></span>{#each items as item (item.value)}<button type="button" role="menuitem">{item.label}</button>{/each}</div></div>
			</div>
		</div>
		<p class="t-card-sum">2 × Elemento uno, 1 × Elemento dos, 3 × Elemento tres, 1 × Elemento cuatro</p>
		<div class="t-card-foot"><span class="t-help">Se entrega con su código</span></div>
	</article>
	<article class="t-card t-card--act t-card--fixed" id="hand" style="margin-top:120px">
		<div class="t-card-head">
			<div><h4>Solicitud 7F3K</h4><span>10:41 · hace 2 min</span></div>
			<div style="position:relative;display:inline-block">
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Opciones" aria-expanded="true">⋮</button>
				<div class="t-menu-wrap" style="width:max-content;top:calc(100% + 8px)"><span class="t-menu-shadow"></span><div class="t-menu" role="menu"><span class="t-menu-fill"></span>{#each items as item (item.value)}<button type="button" role="menuitem">{item.label}</button>{/each}</div></div>
			</div>
		</div>
		<div class="t-card-clip">
			<p class="t-card-sum">2 × Elemento uno, 1 × Elemento dos, 3 × Elemento tres, 1 × Elemento cuatro</p>
			<div class="t-card-foot"><span class="t-help">Se entrega con su código</span></div>
		</div>
	</article>
</div>
