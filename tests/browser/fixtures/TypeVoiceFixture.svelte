<script lang="ts">
	// Every text whose voice Telar decides: the titles of a view and the brand name (serif), and everything inside a view (sans)
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="t-pagehead"><h1 id="pagehead">Pantalla</h1></div>
	<div class="t-app"><div class="t-screen-body"><div class="t-pagehead"><h1 id="apphead">Pantalla amplia</h1></div></div></div>
	<div class="t-app"><div class="t-screen-body"><div class="t-statehead"><h1 id="app-statehead">Estado</h1></div><div><div class="t-ident"><h2 id="app-ident">Negocio uno</h2></div></div><div class="t-sheet"><div class="t-ident"><h2 id="app-sheet-ident">Negocio uno</h2></div></div></div></div>
	<div class="t-desk-main"><div class="t-statehead"><h1 id="desk-statehead">Estado</h1></div><div class="t-ident"><h2 id="desk-ident">Negocio uno</h2></div></div>
	<div class="t-desk-head"><h1 id="deskhead">Escritorio</h1></div>
	<div class="t-sheet-head"><span></span><div><h4 id="sheet">Hoja</h4></div></div>
	<div class="t-sidepanel-head"><div><h2 id="sidepanel">Panel</h2></div></div>
	<div class="t-dialog" style="position:static"><h4 id="dialog">Diálogo</h4></div>
	<div class="t-sheet-header"><h2 id="sheet-zones">Hoja con zonas</h2></div>
	<div class="t-sidepanel t-sidepanel--zones"><div class="t-sidepanel-head"><h2 id="sidepanel-zones">Panel con zonas</h2></div></div>
	<div class="t-dialog t-dialog--zones" style="position:static"><div class="t-dialog-head"><h2 id="dialog-zones">Diálogo con zonas</h2></div></div>
	<div class="t-empty"><h4 id="empty">Pantalla vacía</h4></div>
	<div class="t-statehead"><h1 id="statehead">Estado</h1><p id="statehead-p">Párrafo de estado.</p></div>
	<div class="t-flow-head"><h1 id="flowhead">Bienvenida</h1><p id="flowhead-p">Párrafo de bienvenida.</p></div>

	<div class="t-ident"><h2 id="ident">Negocio uno</h2><p id="ident-p">Párrafo de identidad.</p></div>
	<a class="t-topbar-brand" id="topbar" href="#brand">Marca</a>
	<div class="t-sidenav-id"><span><b id="sidenav">Marca</b></span></div>
	<footer class="t-foot"><div class="top"><div class="who"><span class="brand" id="footbrand">Marca</span><p class="about" id="about">Párrafo de pie.</p></div></div></footer>

	<section class="t-section"><h4 id="section">Sección</h4></section>
	<section class="t-section"><div class="t-sechead"><h4 id="sectionhead">Sección con acción</h4></div></section>
	<div class="t-sechead"><h2 id="sechead-h2">Parte de la página</h2></div>
	<div class="t-sechead"><h3 id="sechead">Parte de la página</h3></div>
	<div class="t-board-col"><h2 id="column">Columna</h2></div>
	<fieldset class="t-fieldset"><legend id="legend">Grupo de opciones</legend></fieldset>
	<div class="t-legal"><section><h3 id="legal">Apartado</h3></section></div>

	<div class="t-card"><h4 id="card">Tarjeta</h4><p id="card-p">Párrafo de tarjeta.</p></div>
	<div class="t-card t-card--act"><div class="t-card-head"><div><h4 id="cardact">Tarjeta con acciones</h4></div></div></div>
	<button type="button" class="t-disc"><span class="t-disc-t" id="disclosure">Se despliega</span></button>

	<span class="t-sidenav-group" id="group-nav">Catálogo</span>
	<nav class="t-contents"><div role="group"><span class="t-contents-group" id="group-contents">Catálogo</span></div><div role="group"><div class="t-contents-group"><a id="group-contents-link" href="#section">Catálogo</a></div></div></nav>
	<div class="t-palette-group" id="group-palette">Catálogo</div>
	<div class="t-toc-h" id="group-toc">Catálogo</div>
	<div class="t-select"><select class="t-input" aria-label="Opción"><optgroup><legend id="group-select">Catálogo</legend><option>Opción uno</option></optgroup></select></div>
	<p id="muted" style="color:var(--text-muted)">Gris</p>

	<button type="button" class="t-tile"><b id="tile">Aa</b><span>Mosaico</span></button>
	<dl class="t-figs"><div><dt>Total</dt><dd id="figs">12</dd></div></dl>

	<div class="t-week-head"><span></span><span>lun<b id="weekdate">22</b></span></div>
</div>
