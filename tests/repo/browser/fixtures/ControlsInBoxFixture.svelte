<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	// Every box a control can sit in, besides the page itself
	const boxes = ['t-card', 't-group', 't-row', 't-choice', 't-sidepanel', 't-sidenav', 't-wrow', 't-week-day', 't-card t-card--anil', 't-card t-card--teja', 't-card t-card--encino'];
</script>

{#snippet controls()}
	<input class="t-input" data-c="input" aria-label="Nombre" />
	<button type="button" class="t-pill" data-c="pill">Todos</button>
	<div class="t-seg" data-c="seg" role="group" aria-label="Vista"><button type="button" aria-pressed="false">Día</button><button type="button" aria-pressed="false">Semana</button></div>
	<div class="t-stepper" data-c="stepper"><button type="button" aria-label="Menos">-</button><output>1</output><button type="button" aria-label="Más">+</button></div>
	<div class="t-days" role="group" aria-label="Días"><button type="button" data-c="day" aria-pressed="false">L</button></div>
	<span class="t-badge" data-c="badge">Nuevo</span>
	<span class="t-badge t-badge--muted" data-c="muted">Pausado</span>
	<button type="button" class="t-iconbtn" data-c="tonal" aria-label="Cerrar"></button>
	<span class="t-skel" data-c="skel" style="width:40px;height:12px"></span>
	<span class="t-img t-img--empty" data-c="img" style="width:40px;height:40px"></span>
	<span class="t-thumb-empty" data-c="thumb"></span>
	<button type="button" class="t-upload" data-c="upload" aria-label="Subir"></button>
	<div class="t-code-input" style="--n:1"><span data-c="code">1</span></div>
	<button type="button" class="t-search" data-c="search" style="width:120px"><span>Buscar</span></button>
{/snippet}

{#snippet chosen()}
	<button type="button" class="t-pill" data-chosen="pill" aria-pressed="true">Todos</button>
	<div class="t-seg" role="group" aria-label="Vista"><button type="button" data-chosen="seg" aria-pressed="true">Día</button><button type="button" aria-pressed="false">Semana</button></div>
	<div class="t-days" role="group" aria-label="Días"><button type="button" data-chosen="day" aria-pressed="true">L</button></div>
	<span class="t-badge t-badge--accent" data-chosen="accent">3 nuevos</span>
	<div class="t-seg" role="group" aria-label="Vista" style="position:relative;--segs:2;--shown:0;width:120px"><span class="t-seg-ind" data-chosen="ind"></span><button type="button">Día</button><button type="button">Semana</button></div>
{/snippet}

{#snippet states()}
	{#each ['is-hover', 'is-active'] as state (state)}
		<button type="button" class="t-iconbtn {state}" data-s="tonal {state}" aria-label="Cerrar"></button>
		<button type="button" class="t-pill {state}" data-s="pill {state}">Todos</button>
		<div class="t-days" role="group" aria-label="Días"><button type="button" class={state} data-s="day {state}" aria-pressed="false">L</button></div>
		<button type="button" class="t-upload {state}" data-s="upload {state}" aria-label="Subir"></button>
	{/each}
{/snippet}

{#snippet meter()}
	<div class="t-meters"><div class="t-meter" data-m="track"><span><span>Fotos</span><span>3 de 10</span></span><span class="track"><i style="width:30%"></i></span></div></div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px">
	<div data-box="page" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">{@render controls()}{@render chosen()}{@render states()}</div>
	{#each boxes as box (box)}
		<div class={box} data-box={box} style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;position:relative;width:auto;margin-top:8px">{@render controls()}{@render chosen()}{@render states()}</div>
	{/each}
	<div data-box="page-meter">{@render meter()}</div>
	<div class="t-group" data-box="group-meter">{@render meter()}</div>
	<div class="t-week-day" style="height:80px;margin-top:8px"><div class="t-week-ev" data-c="event" style="top:8px;height:40px">Junta</div></div>
	<div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge" data-photo="badge">Nuevo</span></span></span></div>
	<div data-surface="sheet" class="t-sheet" style="position:static">Hoja</div>
	<div data-surface="header" class="t-header">Encabezado</div>
	<div data-surface="card" class="t-card">Tarjeta</div>
	<div data-surface="group" class="t-group">Grupo</div>
	<div data-surface="row" class="t-row">Fila</div>
</div>
