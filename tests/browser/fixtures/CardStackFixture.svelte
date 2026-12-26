<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';

	let { theme = 'light', kind = 'card', next }: { theme?: string; kind?: string; next?: string } = $props();
	const items = ['Editar', 'Duplicar', 'Compartir', 'Pausar', 'Mover', 'Archivar'].map((label) => ({ value: label, label }));
</script>

<!-- Two cards of a fixed height, one right under the other as in a list of cards, with `Card` or written by hand; or a foot with an action and its help, with and without `t-card-clip` -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:390px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
	{#if kind === 'card'}
		{#each ['first', 'next'] as id (id)}
			<div {id}>
				<Card fixed title="Taller de dibujo" detail="Sábados, 10:00" href={id === 'next' ? next : undefined}>
					{#snippet options()}<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" {items}>{#snippet trigger()}⋮{/snippet}</Menu>{/snippet}
					<p>Quedan 4 lugares.</p>
				</Card>
			</div>
		{/each}
	{:else if kind === 'hand'}
		{#each ['first', 'next'] as id (id)}
			<div {id}>
				<article class="t-card t-card--fixed">
					<div class="t-card-head">
						<div><h4>Taller de dibujo</h4><span>Sábados, 10:00</span></div>
						<div style="position:relative;display:inline-block">
							<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Opciones">⋮</button>
							<div class="t-menu-wrap" class:is-closed={id === 'next'} style="width:max-content;top:calc(100% + 8px)"><span class="t-menu-shadow"></span><div class="t-menu" role="menu"><span class="t-menu-fill"></span>{#each items as item (item.value)}<button type="button" role="menuitem">{item.label}</button>{/each}</div></div>
						</div>
					</div>
					<div class="t-card-clip"><div class="t-card-body"><p>Quedan 4 lugares.</p></div></div>
				</article>
			</div>
		{/each}
	{:else}
		{#each ['bare', 'wrapped'] as id (id)}
			<article class="t-card t-card--act t-card--fixed" {id}>
				<div class="t-card-head"><div><h4>Solicitud 7F3K</h4></div></div>
				{#if id === 'bare'}{@render foot()}{:else}<div class="t-card-clip">{@render foot()}</div>{/if}
			</article>
		{/each}
	{/if}
</div>

{#snippet foot()}<div class="t-card-foot"><button type="button" class="t-btn t-btn--primary">Aceptar</button><span class="t-help">Se entrega con su código</span></div>{/snippet}
