<script lang="ts">
	import Select from '../../../components/Select/Select.svelte';
	import Slider from '../../../components/Slider/Slider.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const PLACES = [
		{ value: 'centro', label: 'Centro' },
		{ value: 'norte', label: 'Norte' }
	];
</script>

<!-- One of every piece that is touched, each under the name the test calls it by -->
<div class="telar" data-theme={theme} style="padding:24px;display:grid;gap:16px;justify-items:start;width:min(100%,480px)">
	<button type="button" data-name="primary" class="t-btn t-btn--primary">Guardar</button>
	<button type="button" data-name="destructive" class="t-btn t-btn--destructive">Eliminar</button>
	<button type="button" data-name="tonal" class="t-btn t-btn--tonal">Agregar</button>
	<button type="button" data-name="secondary" class="t-btn t-btn--secondary">Volver</button>
	<button type="button" data-name="text" class="t-btn t-btn--text">Ahora no</button>
	<button type="button" data-name="text danger" class="t-btn t-btn--text t-btn--danger">Quitar</button>
	<button type="button" data-name="icon" class="t-iconbtn" aria-label="Más">+</button>
	<button type="button" data-name="icon plain" class="t-iconbtn t-iconbtn--plain" aria-label="Más">+</button>
	<button type="button" data-name="icon primary" class="t-iconbtn t-iconbtn--primary" aria-label="Más">+</button>
	<button type="button" data-name="icon danger" class="t-iconbtn t-iconbtn--plain t-iconbtn--danger" aria-label="Quitar">+</button>
	<button type="button" data-name="icon float" class="t-iconbtn t-iconbtn--float" aria-label="Subir">+</button>
	<button type="button" data-name="float" class="t-btn t-btn--float">Ver el mapa</button>
	<div class="t-opens" style="width:100%"><label data-name="opened card" class="t-choice"><input type="checkbox" class="t-check" checked /><span>Cupón</span></label></div>
	<div class="t-times-rows" style="width:80px"><div data-name="time row">09</div></div>
	<button type="button" data-name="pill" class="t-pill" aria-pressed="false">Hoy</button>
	<div class="t-stepper"><button type="button" data-name="stepper" aria-label="Agregar uno">+</button></div>
	<div class="t-seg" role="tablist"><button type="button" role="tab" aria-selected="true">Día</button><button type="button" role="tab" data-name="tab" aria-selected="false">Semana</button></div>
	<div class="t-days" role="group" aria-label="Días"><button type="button" data-name="day" aria-pressed="false">L</button></div>
	<div class="t-field" style="width:100%"><span class="t-label" id="date">Día</span><button type="button" data-name="date" class="t-input t-date" aria-haspopup="dialog" aria-expanded="false" aria-labelledby="date"><span>12 de enero</span></button></div>
	<div data-of="select" style="width:100%"><Select label="Sucursal" options={PLACES} value="centro" /></div>
	<div data-of="compact"><Select label="Sucursal" options={PLACES} value="centro" compact /></div>
	<div data-of="slider" style="width:100%"><Slider label="Volumen" min={0} max={10} value={5} buttons decreaseLabel="Menos" increaseLabel="Más" /></div>
	<button type="button" data-name="search" class="t-search"><span>Buscar</span></button>
	<button type="button" data-name="upload" class="t-upload" aria-label="Agregar foto">+</button>
	<button type="button" data-name="file one" class="t-file-one" aria-label="Agregar archivo">+</button>
	<label data-name="file zone" class="t-file-zone" for="file"><span>Agregar archivo</span></label>
	<label data-name="file dash" class="t-upload t-file-add t-file-dash" for="file"><span class="in">Agregar otro</span></label>
	<input id="file" type="file" class="t-vh" />
	<div class="t-codeblock-tabs" role="tablist"><button type="button" role="tab" aria-selected="true">HTML</button><button type="button" role="tab" data-name="code tab" aria-selected="false">CSS</button></div>
	<div class="t-dl t-group" style="width:100%"><button type="button" data-name="row" class="t-dl-row">Horario</button><div class="t-srow"><span class="t-dl-row">Lunes</span><button type="button" data-name="grip" class="t-grip" aria-label="Mover">=</button></div></div>
	<button type="button" data-name="contents row" class="t-tocrow"><span>En esta página</span></button>
	<a href="#row" data-name="card row" class="t-row">Pedido</a>
	<label data-name="option card" class="t-choice" style="width:100%"><input type="checkbox" class="t-check" /><span>Entrega</span></label>
	<div class="t-menu" role="menu" style="position:static"><button type="button" role="menuitem" data-name="option">Editar</button><button type="button" role="menuitem" data-name="option danger" class="danger">Eliminar</button></div>
	<div class="t-swipe" style="position:relative;width:200px;height:48px"><button type="button" data-name="swipe" class="t-swipe-act" style="clip-path:none">Quitar</button></div>
	<div class="t-chosenbar-body" style="width:200px"><button type="button" data-name="action" class="t-chosenbar-act">Mover</button></div>
	<nav class="t-sidenav" aria-label="Lugares"><a href="#row" data-name="place">Pedidos</a></nav>
	<header class="t-header"><nav aria-label="Sitio"><a href="#row" data-name="header">Menú</a></nav></header>
	<!-- Inside what is raised, where what is tonal has the ground of the page -->
	{#each ['t-menu', 't-popover', 't-header t-header--float', 't-tabbar'] as raised (raised)}
		<div class={raised} data-in={raised.split(' ').at(-1)} style="position:static;height:auto;width:100%;gap:8px">
			<button type="button" data-name="tonal inside" class="t-btn t-btn--tonal">Agregar</button>
			<button type="button" data-name="icon inside" class="t-iconbtn" aria-label="Más">+</button>
			<button type="button" data-name="date inside" class="t-input t-date" aria-haspopup="dialog" aria-expanded="false"><span>12 de enero</span></button>
			<div data-name="select inside" style="width:100%"><Select label="Sucursal" options={PLACES} value="centro" /></div>
			{#if raised === 't-tabbar'}<button type="button" data-name="pill inside" class="t-pill" aria-pressed="false">Hoy</button>{/if}
		</div>
	{/each}
	<!-- What is only turned on, and the boxes the keyboard goes through -->
	<input type="checkbox" class="t-switch" data-name="switch" role="switch" aria-label="Avisos" />
	<input type="checkbox" class="t-switch" data-name="switch on" role="switch" aria-label="Correos" checked />
	<input type="checkbox" class="t-check" data-name="check" aria-label="Todos" />
	<input type="checkbox" class="t-check" data-name="check on" aria-label="Algunos" checked />
	<input type="radio" class="t-radio" data-name="radio" name="one" aria-label="Uno" />
	<div class="t-dl t-group" style="width:100%"><label class="t-line" data-name="line"><span>Todos los días</span><input type="checkbox" class="t-check" /></label></div>
	<button type="button" data-name="disclosure" class="t-disc" aria-expanded="false"><span>Detalles</span><span class="t-disc-i"></span></button>
	<nav class="t-toc" aria-label="Secciones"><a href="#row" data-name="section">Uso</a></nav>
	<div class="t-tiles"><button type="button" class="t-tile" role="radio" aria-checked="false" data-name="tile"><b>Aa</b><span>Lana</span></button></div>
	<button type="button" class="t-swatch" role="radio" aria-checked="false" aria-label="Lana" data-name="swatch" style="background:#888"></button>
	<div class="t-times-rows" role="listbox" aria-label="Horas"><button type="button" role="option" aria-selected="false" data-name="time">10:00</button></div>
	<div class="t-cal-body"><button type="button" data-name="date in month"><span>13</span></button></div>
	<!-- With no class of its own, and in a row that slides or that cuts what does not fit -->
	<div class="t-seg" role="group" aria-label="Filtro"><button type="button" aria-pressed="true" data-name="filter">Activos</button><a href="#states" data-name="seg link">Resumen</a></div>
	<button type="button" data-name="bare">De la página</button>
	<div class="t-pills t-pills--scroll" style="margin-inline:0"><button type="button" class="t-pill" data-name="sliding pill">Todo</button></div>
	<div class="t-chips t-chips--scroll" style="margin-inline:0"><button type="button" class="t-pill t-chip" aria-pressed="false" data-name="sliding chip">Nuevos</button></div>
	<div class="t-toolbar-pills"><button type="button" class="t-pill" data-name="toolbar pill">Todas</button></div>
	<!-- What is off and has to be read: each one with its reason -->
	<div class="t-field" style="width:100%"><input class="t-input" data-name="field off" aria-label="Correo" value="ana@correo" disabled /></div>
	<div data-name="select off" style="width:100%"><Select label="Sucursal" options={PLACES} value="centro" help="Cerrada hoy" disabled /></div>
	<div class="t-dl t-group" style="width:100%"><button type="button" class="t-dl-row t-dl-row--2 is-off" data-name="row off" disabled><svg class="t-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z" /></svg><span><b>Tarjeta</b><small>Agrega una cuenta para cobrar así</small></span><svg class="t-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z" /></svg></button></div>
	<div class="t-dl t-group" style="width:100%"><label class="t-line is-off" data-name="line off"><span>Envío <small>No llega a esta zona</small></span><input type="checkbox" class="t-check" disabled checked /></label></div>
	<label class="t-checkline is-off" data-name="check line off"><input type="checkbox" class="t-check" disabled /><span>Factura <small>Falta tu RFC</small></span></label>
	<label class="t-choice t-choice--2 is-off" data-name="card off" style="width:100%"><input type="radio" class="t-radio" disabled /><span>A domicilio <small>No llega a esta zona</small></span><span class="x">$40</span></label>
	<div class="t-menu" role="menu" aria-label="Apagadas" style="position:static"><button type="button" role="menuitem" class="is-off" aria-disabled="true" data-name="option off"><svg class="t-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z" /></svg><span>Mover<small>No hay otra mesa libre</small></span></button><button type="button" role="menuitem" class="danger is-off" aria-disabled="true" data-name="delete option off"><svg class="t-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z" /></svg><span>Eliminar<small>Tiene pedidos abiertos</small></span></button></div>
	<!-- Links, each in the place it lives -->
	<a href="#row" data-name="link" class="t-link">Ver los pedidos</a>
	<div class="t-minifoot"><span class="fl"><a href="#row" data-name="minifoot link">Ayuda</a></span></div>
	<footer class="t-foot" style="width:100%"><div class="cols"><div><a href="#row" data-name="footer link">Contacto</a></div></div></footer>
	<nav class="t-crumbs" aria-label="Ruta" style="display:block"><ol><li><a href="#row" data-name="crumb">Inicio</a><span class="t-crumbs-sep">/</span></li><li><span aria-current="page">Pedidos</span></li></ol></nav>
	<header class="t-appbar"><div class="t-appbar-row"><div class="t-appbar-back"><a href="#row" data-name="way back" class="t-appbar-from"><span>Pedidos</span></a></div></div></header>
	<p style="margin:0;width:150px;font:400 16px/24px var(--font-text)">Lee los <a href="#row" data-name="inline link" class="t-link t-link--inline">términos de uso del servicio</a> antes de seguir.</p>
	<!-- The same, chosen -->
	<button type="button" data-name="chosen pill" class="t-pill" aria-pressed="true">Hoy</button>
	<button type="button" data-name="chosen chip" class="t-pill t-chip" aria-pressed="true"><span class="t-chip-label">Abiertos</span></button>
	<div class="t-days" role="group" aria-label="Días elegidos"><button type="button" data-name="chosen day" aria-pressed="true">M</button></div>
	<div class="t-seg" role="tablist"><button type="button" role="tab" data-name="chosen tab" aria-selected="true">Día</button><button type="button" role="tab" aria-selected="false">Semana</button></div>
	<div class="t-seg" role="radiogroup" aria-label="Vista" style="--segs:2"><i class="t-seg-ind"></i><label data-name="chosen option"><input type="radio" name="view" class="t-vh" checked />Día</label><label data-name="group option"><input type="radio" name="view" class="t-vh" />Semana</label></div>
	<nav class="t-sidenav" aria-label="Lugar actual"><a href="#row" data-name="chosen place" aria-current="page">Pedidos</a></nav>
	<header class="t-header"><nav aria-label="Página actual"><a href="#row" data-name="chosen header" aria-current="page">Menú</a></nav></header>
	<nav class="t-tabbar" aria-label="Pestañas" style="--tabs:2;position:relative"><i class="t-tabbar-ind"></i><a href="#row" data-name="chosen bar" aria-current="page">Inicio</a><a href="#row">Ajustes</a></nav>
	<nav class="t-pagination" aria-label="Páginas" style="width:640px;justify-self:start"><div class="t-pagination-row"><a href="#row" data-name="chosen page" aria-current="page">1</a></div></nav>
	<div class="t-codeblock-tabs" role="tablist"><button type="button" role="tab" data-name="chosen code tab" aria-selected="true">HTML</button></div>
	<a href="#row" data-name="chosen row" class="t-wrow" aria-current="true">Pedido 12</a>
	<div class="t-cal-body"><button type="button" data-name="chosen date" class="is-on"><span>12</span></button></div>
	<div role="listbox" aria-label="Resultados" style="width:100%"><button type="button" role="option" class="t-palette-item" data-name="result" aria-selected="false">Pedidos</button></div>
</div>
