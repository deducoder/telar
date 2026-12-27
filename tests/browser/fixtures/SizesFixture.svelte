<script lang="ts">
	// The measures of the pill, the segmented control, the large icon button, the row, the data list, the plain card and the steppers,
	// drawn with the classes alone as the pieces draw them. `part` picks which, and `end` how the sheet of a desktop ends
	let { theme = 'light', part = '', end = '' }: { theme?: string; part?: string; end?: string } = $props();

	const MINUS = 'M200-440v-80h560v80H200Z';
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const sections = ['Destacados', 'Sección uno', 'Sección dos', 'Sección tres', 'Sección cuatro', 'Sección cinco'];
</script>

{#snippet ico(d: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>{/snippet}

{#snippet field(id: string, label: string, value: number)}
	<div class="t-field">
		<label class="t-label" for={id}>{label}</label>
		<div class="t-stepper t-stepper--field" id="{id}-box">
			<button type="button" aria-label="Menos">{@render ico(MINUS)}</button>
			<input {id} type="text" inputmode="numeric" {value} />
			<button type="button" aria-label="Más">{@render ico(PLUS)}</button>
		</div>
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="box-sizing:border-box;background:var(--surface);color:var(--text);min-height:100vh;padding:16px">
	{#if part === 'stepper'}
		<div class="t-li t-li--edit">
			<div class="t-li-b">
				<span>Elemento uno</span>
				<div class="t-stepper" id="loose"><button type="button" aria-label="Menos">{@render ico(MINUS)}</button><output aria-live="polite">1</output><button type="button" aria-label="Más">{@render ico(PLUS)}</button></div>
				<div class="t-stepper t-stepper--small" id="small"><button type="button" aria-label="Menos">{@render ico(MINUS)}</button><output aria-live="polite">1</output><button type="button" aria-label="Más">{@render ico(PLUS)}</button></div>
			</div>
		</div>
	{:else if part === 'field'}
		{@render field('alone', 'Cantidad', 10)}
		<div class="t-field">
			<div class="t-pair">
				{@render field('first', 'Lleva', 1000)}
				{@render field('second', 'Paga', 999)}
			</div>
			<span class="t-help">Paga 999 de cada 1000.</span>
		</div>
	{:else if part === 'pills'}
		<div style="display:flex;flex-direction:column;align-items:stretch;gap:8px">
			<div><button type="button" class="t-pill" id="pill">Todos</button></div>
			<div class="t-pills--scroll" id="scroll" role="group" aria-label="Secciones">
				{#each sections as section (section)}<button type="button" class="t-pill" aria-pressed="false">{section}</button>{/each}
			</div>
		</div>
	{:else if part === 'clips'}
		<!-- A pill at the edge of each box of Telar that hides or scrolls what leaves it -->
		<div style="display:flex;flex-direction:column;gap:24px;padding:16px">
			<div class="t-toolbar"><div class="t-toolbar-pills" id="toolbar"><button type="button" class="t-pill">Todos</button><button type="button" class="t-pill">Activos</button></div></div>
			<article class="t-card t-card--act t-card--fixed"><div id="fixed"><button type="button" class="t-pill">Todos</button></div></article>
			<div class="t-sidepanel"><div id="sidepanel"><button type="button" class="t-pill">Todos</button></div></div>
			<div class="t-sheet"><div class="t-sheet-head"><span></span><div><h4>Filtros</h4></div><span></span></div><div class="body"><div id="sheet-top"><button type="button" class="t-pill">Todos</button></div><p style="margin:0">Elige lo que quieres ver.</p></div></div>
		</div>
	{:else if part === 'sheet-end'}
		<!-- A sheet whose content fits and ends in pills: a row that wraps or one that scrolls -->
		<div class="t-sheet" id="sheet">
			<div class="t-sheet-head"><span></span><div><h4>Filtros</h4></div><span></span></div>
			<div class="body" id="body">
				<p style="margin:0">Elige lo que quieres ver.</p>
				<div class={end === 'scroll' ? 't-pills--scroll' : ''} style={end === 'scroll' ? undefined : 'display:flex;gap:8px'}>
					<button type="button" class="t-pill" id="last">Todos</button>
				</div>
			</div>
		</div>
	{:else if part === 'seg'}
		<div style="display:flex;flex-direction:column;gap:16px">
			<div class="t-seg" id="buttons" role="radiogroup" aria-label="Vista"><button type="button" aria-pressed="true">Día</button><button type="button" aria-pressed="false">Semana</button></div>
			<nav class="t-seg-scroll" aria-label="Secciones"><div class="t-seg" id="links" style="--segs:2;--shown:0"><span class="t-seg-ind"></span><a href="#uno" data-label="Uno" aria-current="page">Uno</a><a href="#dos" data-label="Dos">Dos</a></div></nav>
			<div class="t-seg" id="radios" role="radiogroup" aria-label="Plan" style="--segs:2">
				<span class="t-seg-ind" aria-hidden="true"></span>
				<label><input type="radio" name="plan" value="a" checked /><span>Mensual</span></label>
				<label><input type="radio" name="plan" value="b" /><span>Anual</span></label>
			</div>
		</div>
	{:else if part === 'icon'}
		<div style="display:flex;gap:8px;align-items:center">
			<button type="button" class="t-iconbtn t-iconbtn--primary t-iconbtn--large" id="large" aria-label="Agregar">{@render ico(PLUS)}</button>
			<button type="button" class="t-btn t-btn--primary" id="beside">Guardar</button>
		</div>
	{:else if part === 'rows'}
		<div class="t-stack" style="width:358px">
			<div class="t-row" data-one="text"><span>Colores</span></div>
			<a class="t-row" data-one="chevron" href="#a"><span>Materiales</span>{@render ico(CHEVRON)}</a>
			<div class="t-row" data-one="badge"><span>Permisos</span><span class="t-badge t-badge--success">Aprobada</span></div>
			<div class="t-row" data-one="icon button"><span>Turnos</span><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Editar">{@render ico(PLUS)}</button></div>
			<!-- A menu stays in the page while it is closed, with the reason of an option that is off -->
			<div class="t-row" data-one="menu">
				<span>Horarios</span>
				<div style="position:relative;display:inline-block">
					<button type="button" class="t-iconbtn t-iconbtn--plain" aria-haspopup="menu" aria-expanded="false" aria-label="Opciones">{@render ico(PLUS)}</button>
					<div class="t-menu-wrap is-closed" inert><div class="t-menu"><button type="button"><span class="t-menu-two">Duplicar<small>Sin lugar</small></span></button></div></div>
				</div>
			</div>
			<div class="t-row" data-one="switch"><span>Avisos</span><input type="checkbox" class="t-switch" role="switch" aria-label="Avisos" /></div>
			<div class="t-row" data-one="small button"><span>Pedidos</span><button type="button" class="t-btn t-btn--secondary t-btn--small">Ver</button></div>
			<a class="t-row t-row--locked" data-one="locked" href="#plan"><div class="t-lock">{@render ico(PLUS)}</div><span>Solicitudes</span>{@render ico(CHEVRON)}</a>
			<div class="t-row t-row--open" data-one="opens"><button type="button" class="t-row-open">Lugares</button>{@render ico(CHEVRON)}</div>
			<div class="t-row t-row--sell" data-one="sell"><span class="t-row-b"><span class="t-row-n">Elemento uno</span></span><span class="t-row-price"><b>$85</b></span></div>
			<div class="t-row t-removed" data-one="removed" role="status"><span>Colores</span><button type="button" class="t-btn t-btn--text t-btn--small t-removed-undo">Deshacer</button></div>

			<!-- What a row may hold to the side, directly or in a wrapper, none of it taller than 52 -->
			<div class="t-row" data-one="button"><span>Cobros</span><button type="button" class="t-btn t-btn--secondary">Ver</button></div>
			<div class="t-row" data-one="large icon button"><span>Clientes</span><button type="button" class="t-iconbtn t-iconbtn--large" aria-label="Agregar">{@render ico(PLUS)}</button></div>
			<div class="t-row" data-one="stepper"><span>Piezas</span><div class="t-stepper"><button type="button" aria-label="Menos">{@render ico(MINUS)}</button><output>1</output><button type="button" aria-label="Más">{@render ico(PLUS)}</button></div></div>
			<div class="t-row" data-one="wrapped in a div"><span>Entregas</span><div><button type="button" class="t-iconbtn" aria-label="Editar">{@render ico(PLUS)}</button></div></div>
			<div class="t-row" data-one="wrapped in a span"><span>Cupones</span><span><button type="button" class="t-iconbtn" aria-label="Borrar">{@render ico(PLUS)}</button></span></div>
			<div class="t-row" data-one="pill"><span>Zonas</span><button type="button" class="t-pill">Todas</button></div>
			<div class="t-row" data-one="segmented control"><span>Vista</span><div class="t-seg"><button type="button" aria-pressed="true">Día</button><button type="button" aria-pressed="false">Mes</button></div></div>
			<div class="t-row t-removed" data-one="removed with a large button" role="status"><span>Clientes</span><button type="button" class="t-iconbtn t-iconbtn--large" aria-label="Agregar">{@render ico(PLUS)}</button><button type="button" class="t-btn t-btn--text t-btn--small t-removed-undo">Deshacer</button></div>
			<!-- The options of a row on a phone are its button and the closed sheet of the product beside it -->
			<div class="t-row" data-one="sheet of actions"><span>Sedes</span><button type="button" class="t-iconbtn" aria-haspopup="dialog" aria-label="Opciones">{@render ico(PLUS)}</button><dialog class="t-sheet"></dialog></div>

			<div class="t-row" data-more="detail"><span>Ana López<small>Coordinación</small></span></div>
			<div class="t-row t-row--open" data-more="opens with detail"><button type="button" class="t-row-open">Luis Pérez<small>Pintura</small></button></div>
			<div class="t-row" data-more="photo"><span class="ph"></span><span>Elemento dos</span></div>
			<div class="t-row" data-more="image"><span class="t-img t-img--thumb"></span><span>Elemento tres</span></div>
			<div class="t-row t-row--sell" data-more="place of a photo"><span class="t-thumb-empty">{@render ico(PLUS)}</span><span class="t-row-b"><span class="t-row-n">Elemento cuatro</span></span><span class="t-row-price"><b>$35</b></span></div>
			<div class="t-row t-row--sell" data-more="struck price"><span class="t-row-b"><span class="t-row-n">Elemento cinco</span></span><span class="t-row-price"><b>$45</b><s>$60</s></span></div>
			<div class="t-row t-row--sell" data-more="tags"><span class="t-row-b"><span class="t-row-n">Elemento seis</span><span class="t-row-tags"><span class="t-badge t-badge--accent">2x1</span></span></span><span class="t-row-price"><b>$45</b></span></div>
			<div class="t-row" id="long"><span>Un nombre tan largo que no cabe en una sola línea de la fila en un teléfono</span></div>
		</div>
	{:else if part === 'data'}
		<div class="t-group"><dl class="t-dl" id="group"><div><dt>Inicio</dt><dd>8 de enero</dd></div><div id="group-2"><dt>Personas</dt><dd>12</dd></div></dl></div>
		<article class="t-card t-card--act" id="card">
			<div class="t-card-head"><div><h4 id="title">Mural del centro</h4><span>Empieza el 8 de enero</span></div></div>
			<dl class="t-dl"><div><dt>Personas</dt><dd>12</dd></div><div id="card-2"><dt id="card-term">Lugar</dt><dd id="card-value">Centro</dd></div></dl>
		</article>
		<article class="t-card t-card--act"><div class="t-group"><dl class="t-dl"><div><dt>Turno</dt><dd>Mañana</dd></div><div id="boxed-2"><dt>Cupo</dt><dd>8</dd></div></dl></div></article>
		<div class="t-card" id="simple"><h4 id="simple-title">Entrega</h4><dl class="t-dl"><div><dt>Personas</dt><dd>12</dd></div><div id="simple-2"><dt id="simple-term">Lugar</dt><dd>Centro</dd></div></dl></div>
		<!-- A row a product tints with a class of its own -->
		<dl class="t-dl"><div><dt>Antes</dt><dd>1</dd></div><div id="tinted" class="tint"><dt>Ahora</dt><dd>2</dd></div></dl>
	{:else if part === 'card'}
		<div class="t-card" id="plain"><h4 id="heading">Entrega</h4><p>Dónde se recibe el material.</p></div>
	{/if}
</div>

<style>
	/* The color a product gives a row, with one class of weight */
	:global(.tint) {
		background-color: rgb(255, 0, 0);
	}
</style>
