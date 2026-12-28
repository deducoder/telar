<script lang="ts">
	import Avatar from '../../../components/Avatar/Avatar.svelte';
	import AvatarGroup from '../../../components/AvatarGroup/AvatarGroup.svelte';

	// A person, or with `group` several, in every piece that arranges what it holds, at each size: as it is alone, whatever the place gives to its other spans
	let { theme = 'light', wide = '328', group = '' }: { theme?: string; wide?: string; group?: string } = $props();
	const ways = $derived(group ? (['small', 'default'] as const) : (['small', 'default', 'large'] as const));
	const people = ['Ana Ruiz', 'Luis Mora', 'Eva Paz'].map((name) => ({ name }));
	type Way = 'small' | 'default' | 'large';
	let touched = $state(0);
</script>

{#snippet one(way: Way)}{#if group && way !== 'large'}<AvatarGroup {people} max={2} label="Participan 3 personas" size={way} />{:else}<Avatar name="Ana Ruiz" size={way} />{/if}{/snippet}

<div class="telar" data-theme={theme} data-touched={touched} style="background:var(--surface);color:var(--text);padding:16px;width:{wide}px;box-sizing:content-box">
	{#each ways as way (way)}
		<section id={way} style="display:flex;flex-direction:column;gap:8px;margin-bottom:40px">
			<div data-place="alone">{@render one(way)}</div>
			<div data-place="narrow line" style="display:flex;gap:8px">{@render one(way)}<span style="flex:none;width:400px">Ana Ruiz</span></div>
			<div data-place="row" class="t-row">{@render one(way)}<span>Ana Ruiz<small>Administración</small></span></div>
			<div data-place="row of one line" class="t-row">{@render one(way)}<span>Ana Ruiz</span></div>
			<div data-place="row that opens" class="t-row t-row--open"><button type="button" class="t-row-open" onclick={() => touched++}>Un elemento<small>Su detalle</small></button>{@render one(way)}</div>
			<div data-place="line" class="t-group"><div class="t-line">{@render one(way)}<span>Ana Ruiz<small>Administración</small></span></div></div>
			<div data-place="data row" class="t-dl"><div class="t-dl-row">{@render one(way)}<span>Ana Ruiz</span></div></div>
			<div data-place="data row with a button" class="t-dl"><div class="t-dl-row">{@render one(way)}<span>Ana Ruiz</span><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Quitar"></button></div></div>
			<div data-place="data row of two lines" class="t-dl"><div class="t-dl-row t-dl-row--2">{@render one(way)}<span><b>Ana Ruiz</b><small>Administración</small></span></div></div>
			<div data-place="section head" class="t-sechead"><h3>Equipo</h3>{@render one(way)}</div>
			<div data-place="card head" class="t-card t-card--act"><div class="t-card-head"><div>{@render one(way)}<h4>Ana Ruiz</h4></div></div></div>
			<div data-place="sheet head" class="t-sheet-head"><div>{@render one(way)}<h2>Ana Ruiz</h2></div></div>
			<div data-place="side panel head" class="t-sidepanel"><div class="t-sidepanel-head"><div>{@render one(way)}<h2>Ana Ruiz</h2></div></div></div>
			<label data-place="option" class="t-choice">{@render one(way)}<span>Ana Ruiz</span><input type="radio" class="t-radio" name="who-{way}" /></label>
			<div data-place="sorted row" class="t-sort"><div class="it no-grip">{@render one(way)}<span>Ana Ruiz</span></div></div>
			<label data-place="option of two lines" class="t-choice t-choice--2">{@render one(way)}<span>Ana Ruiz<small>Administración</small></span><input type="radio" class="t-radio" name="two-{way}" /></label>
			<label data-place="check line" class="t-checkline"><input type="checkbox" class="t-check" />{@render one(way)}<span>Ana Ruiz</span></label>
			<div data-place="line that ends" class="t-group"><div class="t-line"><span>Equipo</span>{@render one(way)}<span class="t-badge">En pausa</span></div></div>
			<div data-place="line with a button" class="t-group"><div class="t-line">{@render one(way)}<span class="t-tipwrap"><button type="button" class="t-iconbtn" aria-label="Más"></button></span></div></div>
			<div data-place="line after an icon" class="t-group"><div class="t-line"><i class="t-icircle"></i>{@render one(way)}</div></div>
			<div class="t-tiles"><button type="button" data-place="tile" class="t-tile" aria-pressed="true" style="height:auto">{@render one(way)}<span>Ana Ruiz</span></button></div>
			<div data-place="total" class="t-total">{@render one(way)}<span>$120</span></div>
			<div data-place="dialog title" class="t-dialog-title">{@render one(way)}<h2>Ana Ruiz</h2></div>
			<button type="button" data-place="search" class="t-search" style="height:auto"><span>Buscar</span>{@render one(way)}</button>
			<div data-place="detail line" class="t-sheet-sub">{@render one(way)}<span>Ana Ruiz</span></div>
			<div data-place="detail line after a status" class="t-sheet-sub"><span class="t-badge t-badge--plain">En curso</span><span class="t-sheet-sub-sep"></span>{@render one(way)}</div>
			<div data-place="card line" class="t-card t-card--act"><div class="t-card-head"><div><h4>Proyecto</h4><span><span class="t-badge t-badge--plain">En curso</span>{@render one(way)}</span></div></div></div>
			<div data-place="card line after a status" class="t-card t-card--act"><div class="t-card-head"><div><h4>Proyecto</h4><span><span class="t-badge t-badge--plain">En curso</span><span class="t-card-sub-sep"></span>{@render one(way)}</span></div></div></div>
			<div data-place="second line after a status" class="t-dl"><div class="t-dl-row"><span><small><span class="t-badge t-badge--plain">En curso</span>{@render one(way)}</small></span></div></div>
			<div data-place="second line after a filled status" class="t-group"><div class="t-line"><span><small><span class="t-badge"><svg class="t-ico"></svg>En curso</span>{@render one(way)}</small></span></div></div>
			<p data-place="link"><a href="#persona">{@render one(way)}</a></p>
			<div data-place="card that opens" class="t-card t-card--act t-card--open"><div class="t-card-head"><div><h4><a href="#tarjeta">Proyecto</a></h4></div></div>{@render one(way)}</div>
			<nav data-place="side menu" class="t-sidenav" aria-label="Menú"><a href="#ana">{@render one(way)}<span>Ana Ruiz</span></a></nav>
			<button data-place="button" type="button" class="t-btn t-btn--secondary">{@render one(way)}Ana Ruiz</button>
		</section>
	{/each}
	{#if !group}
		<section id="filled">
			{#each ['t-btn t-btn--primary', 't-btn t-btn--destructive', 't-iconbtn t-iconbtn--primary', 't-btn t-btn--secondary', 't-btn t-btn--tonal'] as filled (filled)}
				{#each ['', ' is-hover', ' is-active', ' is-disabled'] as state (state)}
					<button type="button" data-fill="{filled}{state}" class="{filled}{state}"><Avatar name="Ana Ruiz" size="small" /></button>
				{/each}
			{/each}
			<div class="t-seg" style="width:300px"><button type="button" data-fill="chosen segment" aria-pressed="true"><Avatar name="Ana Ruiz" size="small" /></button><button type="button" data-fill="segment" aria-pressed="false"><Avatar name="Ana Ruiz" size="small" /></button></div>
			<div class="t-palette-item" data-fill="chosen result" role="option" aria-selected="true"><Avatar name="Ana Ruiz" size="small" /></div>
		</section>
	{/if}
</div>
