<script lang="ts">
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';

	// An icon button in every piece that arranges the ones it holds: written by hand, with the component, and, inside a Tooltip, with a control
	// of the product and with the component. They all have to measure the same
	let { theme = 'light' }: { theme?: string } = $props();
	const MORE = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const ways = ['byhand', 'own', 'wrapped', 'wrapped-own'] as const;
	type Way = (typeof ways)[number];
	const forms = [{}, { variant: 'primary' }, { variant: 'secondary' }, { variant: 'text' }, { variant: 'float' }, { variant: 'text', danger: true }, { large: true }] as const;
	let touched = $state<string[]>([]);
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={MORE} /></svg>{/snippet}
{#snippet one(way: Way, plain = false)}
	{@const onclick = () => void touched.push(way)}
	{#if way === 'own'}<IconButton label="Opciones" variant={plain ? 'text' : 'tonal'} {onclick}>{@render icon()}</IconButton>
	{:else if way === 'byhand'}<button type="button" class={['t-iconbtn', plain && 't-iconbtn--plain']} aria-label="Opciones" {onclick}>{@render icon()}</button>
	{:else if way === 'wrapped-own'}<Tooltip text="Lo que se puede hacer"><IconButton label="Opciones" variant={plain ? 'text' : 'tonal'} {onclick}>{@render icon()}</IconButton></Tooltip>
	{:else}<Tooltip text="Lo que se puede hacer"><button type="button" class={['t-iconbtn', plain && 't-iconbtn--plain']} aria-label="Opciones" {onclick}>{@render icon()}</button></Tooltip>{/if}
{/snippet}

{#snippet two(way: Way, look: string)}
	{#if way.startsWith('wrapped')}<Tooltip text="Lo que se puede hacer"><button type="button" class="t-btn {look}">Aceptar</button></Tooltip>
	{:else}<button type="button" class="t-btn {look}">Aceptar</button>{/if}
{/snippet}

<div class="telar" data-theme={theme} data-touched={touched.join(' ')} style="background:var(--surface);color:var(--text);padding:80px 16px;width:390px;box-sizing:border-box">
	{#each ways as way (way)}
		<section id={way} style="margin-bottom:80px">
			<div data-place="page head" class="t-pagehead t-pagehead--tab"><h1>Una lista con un nombre largo</h1>{@render one(way)}</div>
			<div data-place="pill" class="t-headpill" role="group" aria-label="Acciones" style="width:max-content">{@render one(way, true)}{@render one(way, true)}</div>
			<div data-place="row" class="t-row"><span>Un elemento<small>Su detalle</small></span>{@render one(way, true)}</div>
			<div data-place="row that opens" class="t-row t-row--open"><button type="button" class="t-row-open" onclick={() => touched.push('row')}>Un elemento<small>Su detalle</small></button>{@render one(way, true)}</div>
			<div data-place="line" class="t-group"><div class="t-line"><span>Un ajuste<small>Qué cambia</small></span>{@render one(way, true)}</div></div>
			<div data-place="data row" class="t-dl"><div class="t-dl-row"><span>Un dato que se puede quitar</span>{@render one(way, true)}</div></div>
			<div data-place="section head" class="t-sechead"><h3>Sección</h3>{@render one(way)}</div>
			<div data-place="title of a dialog" class="t-dialog-title"><h2>Un título que se parte en más de un renglón para medirlo</h2>{@render one(way, true)}</div>
			<div data-place="card head" class="t-card t-card--act"><div class="t-card-head"><div><h4>Un taller</h4><span>Sábados</span></div>{@render one(way, true)}</div></div>
			<div data-place="image" class="t-imgwrap" style="height:120px">{@render one(way)}</div>
			<nav data-place="side menu" class="t-sidenav" aria-label="Menú"><div class="t-sidenav-id">{@render one(way, true)}<span><b>Un lugar</b><small>Su cuenta</small></span></div></nav>
			<nav data-place="closed side menu" class="t-sidenav is-collapsed" aria-label="Menú"><div class="t-sidenav-id">{@render one(way, true)}<span><b>Un lugar</b></span></div></nav>
			<div data-place="top bar" class="t-topbar t-topbar--compact"><span class="t-topbar-brand">Telar</span>{@render one(way, true)}</div>
			<div data-place="pair of decisions" class="t-decide"><button type="button" class="t-btn t-btn--secondary">Rechazar</button>{@render two(way, 't-btn--primary')}</div>
			<div data-place="foot of a card" class="t-card t-card--act"><div class="t-card-foot"><button type="button" class="t-btn t-btn--secondary">Rechazar</button>{@render two(way, 't-btn--primary')}</div></div>
			<div data-place="label of a field" class="t-field"><div class="t-label-row"><span class="t-label">Fecha</span>{@render two(way, 't-btn--text t-btn--small')}</div><input class="t-input" aria-label="Fecha" /></div>
			<div data-place="under a list" class="t-add">{@render two(way, 't-btn--text t-btn--small')}</div>
		</section>
	{/each}
	<!-- Each form as a button and as a link -->
	<section id="forms" style="display:flex;flex-wrap:wrap;gap:16px">
		{#each forms as form, at (at)}
			{#each [undefined, '#otra'] as href (href)}<span data-form={at}><IconButton label="Opciones" {...form} {href}>{@render icon()}</IconButton></span>{/each}
		{/each}
	</section>
</div>
