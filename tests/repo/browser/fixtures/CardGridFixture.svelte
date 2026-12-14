<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();

	const add = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const long = 'Elemento con un nombre largo que no cabe en dos líneas de la tarjeta';
	const longDesc = 'Descripción larga del elemento que ocupa más de lo que cabe en el espacio de la tarjeta';
</script>

{#snippet button()}<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={add} /></svg></button>{/snippet}
{#snippet foot(price: number)}<div class="t-card-foot-sell"><span class="t-card-price"><b>${price}</b></span>{@render button()}</div>{/snippet}
{#snippet vertical(name: string, desc: string, extra = '')}
	<div class="t-card t-card--photo t-card--sell {extra}">
		<span class="t-card-ph"><span class="ph t-img"></span></span>
		<h4>{name}</h4>
		<p class="t-card-desc">{desc}</p>
		{@render foot(48)}
	</div>
{/snippet}
{#snippet side(name: string, desc: string, extra: string)}
	<div class="t-card t-card--photo t-card--sell t-card--side {extra}">
		<span class="t-card-ph"><span class="ph t-img"></span></span>
		<div class="t-card-b"><h4>{name}</h4><p class="t-card-desc">{desc}</p>{@render foot(65)}</div>
	</div>
{/snippet}

<!-- The sizes of the selling cards, each in its own place: class markup only -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:32px">
	<div class="t-cardgrid" id="grid">
		{@render vertical('Elemento', 'Breve')}
		{@render vertical(long, longDesc)}
		{@render vertical('Elemento tres', 'Breve')}
	</div>
	<div class="t-cardrow" id="featured">
		{@render vertical('Destacado uno', 'Breve', 't-card--feature')}
		{@render vertical('Destacado dos', 'Breve', 't-card--feature')}
		{@render vertical('Destacado tres', 'Breve', 't-card--feature')}
	</div>
	<div id="wide">
		<div class="t-card t-card--photo t-card--sell t-card--wide">
			<span class="t-card-ph"><span class="ph t-img"></span></span>
			<div class="t-card-plate"><h4>{long}</h4><p class="t-card-desc">{longDesc} {longDesc}</p>{@render foot(95)}</div>
		</div>
	</div>
	<div id="side-sm" style="display:flex;flex-direction:column;gap:16px">
		{@render side('Elemento', 'Breve', 't-card--side-sm')}
		{@render side(long, longDesc, 't-card--side-sm')}
	</div>
	<div id="side" style="display:flex;flex-direction:column;gap:16px">
		{@render side('Elemento', 'Breve', '')}
		{@render side(long, longDesc, '')}
	</div>
	<div id="side-row">
		<div class="t-cardrow t-cardrow--full">
			{@render side('Destacado uno', 'Breve', '')}
			{@render side('Destacado dos', 'Breve', '')}
			{@render side('Destacado tres', 'Breve', '')}
		</div>
		<div class="t-dots" aria-hidden="true"><span aria-current="true"></span><span></span><span></span></div>
	</div>
</div>
