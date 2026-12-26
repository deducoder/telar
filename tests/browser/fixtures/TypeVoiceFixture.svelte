<script lang="ts">
	// Every text whose voice Telar decides: the titles of a view and the brand name (serif), and everything inside a view (sans)
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="t-pagehead"><h1 id="pagehead">Pantalla</h1></div>
	<div class="t-app"><div class="t-screen-body"><div class="t-pagehead"><h1 id="apphead">Pantalla amplia</h1></div></div></div>
	<div class="t-desk-head"><h1 id="deskhead">Escritorio</h1></div>
	<div class="t-sechead"><h3 id="sechead-view">Título de vista</h3></div>
	<div class="t-sheet-head"><span></span><div><h4 id="sheet">Hoja</h4></div></div>
	<div class="t-sidepanel-head"><div><h2 id="sidepanel">Panel</h2></div></div>
	<div class="t-dialog" style="position:static"><h4 id="dialog">Diálogo</h4></div>
	<div class="t-empty"><h4 id="empty">Pantalla vacía</h4></div>
	<div class="t-statehead"><h1 id="statehead">Estado</h1><p id="statehead-p">Párrafo de estado.</p></div>
	<div class="t-flow-head"><h1 id="flowhead">Bienvenida</h1><p id="flowhead-p">Párrafo de bienvenida.</p></div>

	<div class="t-ident"><h2 id="ident">Negocio uno</h2><p id="ident-p">Párrafo de identidad.</p></div>
	<a class="t-topbar-brand" id="topbar" href="#brand">Marca</a>
	<div class="t-sidenav-id"><span><b id="sidenav">Marca</b></span></div>
	<footer class="t-foot"><div class="top"><div class="who"><span class="brand" id="footbrand">Marca</span><p class="about" id="about">Párrafo de pie.</p></div></div></footer>

	<section class="t-section"><h4 id="section">Sección</h4></section>
	<section class="t-section"><div class="t-sechead"><h4 id="sectionhead">Sección con acción</h4></div></section>
	<fieldset class="t-fieldset"><legend id="legend">Grupo de opciones</legend></fieldset>
	<div class="t-legal"><section><h3 id="legal">Apartado</h3></section></div>

	<div class="t-card"><h4 id="card">Tarjeta</h4><p id="card-p">Párrafo de tarjeta.</p></div>
	<div class="t-card t-card--act"><div class="t-card-head"><div><h4 id="cardact">Tarjeta con acciones</h4></div></div></div>
	<div class="t-code t-code--card"><div class="t-code-head"><h3 id="reward">Tarjeta de sellos</h3></div></div>
	<button type="button" class="t-disc"><span class="t-disc-t" id="disclosure">Se despliega</span></button>

	<div class="t-week-head"><span></span><span>lun<b id="weekdate">22</b></span></div>
</div>
