<script lang="ts">
	import TabScreen from '../../../components/TabScreen/TabScreen.svelte';
	import Badge from '../../../components/Badge/Badge.svelte';
	import SummaryBar from '../../../components/SummaryBar/SummaryBar.svelte';

	let { theme = 'light', lines = '3', summary = '', short = '', empty = '', component = '', back = '', field = '', bare = '', over = '', subtitle = '', sticky = '', status = '' }: { theme?: string; lines?: string; summary?: string; short?: string; empty?: string; component?: string; back?: string; field?: string; bare?: string; over?: string; subtitle?: string; sticky?: string; status?: string } = $props();
	const rows = $derived(Array.from({ length: Number(lines) }, (_, at) => at + 1));
	const icon = 'M200-200h560v-560H200v560Z';
	const tabs = ['Inicio', 'Elementos', 'Cuenta'].map((label) => ({ href: `#${label}`, label, icon }));
</script>

{#snippet state()}<Badge label={status} status="running" />{/snippet}
{#snippet create()}<button type="button" class="t-iconbtn" aria-label="Crear">+</button>{/snippet}
{#snippet content()}
	{#if short}
		<p id="only">Todavía no hay elementos.</p>
	{:else}
		<div id="filters" style="display:flex;gap:8px"><button type="button" class="t-pill" aria-pressed="true">Todos</button><button type="button" class="t-pill" aria-pressed="false">Activos</button></div>
		{#if empty}
			<div id="empty" class="t-empty">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>
				<h4>Aún no hay elementos</h4>
				<p>Cuando agregues el primero, aparecerá aquí.</p>
				<button type="button" class="t-btn t-btn--primary">Agregar elemento</button>
			</div>
		{:else}
			<div id="list" style="display:flex;flex-direction:column;gap:8px">
				{#each rows as row (row)}<a class="t-row" href="#{row}">Elemento {row}</a>{/each}
			</div>
			{#if field}
				<!-- A field at the foot of the content, with its error line under it -->
				<div style="display:flex;flex-direction:column;gap:8px">
					<label class="t-label" for="foot">Nota</label>
					<input class="t-input is-error" id="foot" aria-invalid="true" aria-describedby="foot-error" />
					<p class="t-help t-help--error" id="foot-error">Escribe una nota.</p>
				</div>
			{/if}
		{/if}
	{/if}
{/snippet}
<!-- What a product puts above the bar, of the 64 that the zone counts -->
{#snippet before()}{#if over === 'hidden'}<div hidden>Sin proceso en curso</div>{:else}<a id="above" href="#estado" style="display:flex;align-items:center;height:64px;box-sizing:border-box;padding:0 20px;border-radius:var(--radius-pill);background:var(--surface-raised);color:var(--text)">En proceso</a>{/if}{/snippet}
{#snippet selection()}<SummaryBar visible title="2 elementos" actionLabel="Continuar" above={over ? before : undefined} />{/snippet}

<div class="telar" data-theme={theme}>
	{#if component}
		<TabScreen title="Elementos" subtitle={subtitle || undefined} sticky={!!sticky} status={status ? state : undefined} back={back ? { href: '#origen', label: 'Regresar' } : undefined} actions={create} summary={summary ? selection : undefined} {...bare ? {} : { tabs, current: 1, label: 'Principal' }}>{@render content()}</TabScreen>
	{:else}
		<!-- A tab screen built with the classes only: what a product without the component writes. -->
		<div class="t-screen">
			<div class="t-screen-body">
				<header class="t-pagehead t-pagehead--tab"><h1>Elementos</h1>{@render create()}</header>
				{@render content()}
			</div>
			{#if summary}
				<div class="t-sumbar-wrap">{#if over}{@render before()}{/if}<div class="t-sumbar"><span class="t-sumbar-t"><b>2 elementos</b></span><button type="button" class="t-btn t-btn--primary">Continuar</button></div></div>
			{/if}
			{#if !bare}
				<div class="t-tabbar-wrap">
					<nav aria-label="Principal">
						<div class="t-tabbar" style="--tabs:3;--shown:1">
							<span class="t-tabbar-ind"></span>
							{#each tabs as tab, at (tab.label)}<a href={tab.href} aria-current={at === 1 ? 'page' : undefined}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={tab.icon} /></svg><span>{tab.label}</span></a>{/each}
						</div>
					</nav>
				</div>
			{/if}
		</div>
	{/if}
</div>
