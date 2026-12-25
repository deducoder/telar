<script lang="ts">
	// Each piece that says something only with a background or a shadow, with the same content in each of its states, so what tells two of them apart is the state
	let { theme = 'light' }: { theme?: 'light' | 'dark' } = $props();
	const some = (node: HTMLInputElement) => void (node.indeterminate = true);
	const ICON = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ICON} /></svg>{/snippet}

<div class="telar" data-theme={theme} style="display:flex;flex-direction:column;align-items:flex-start;gap:16px;width:360px;padding:16px">
	<input type="checkbox" role="switch" class="t-switch" id="switch-off" aria-label="Avisos" />
	<input type="checkbox" role="switch" class="t-switch" id="switch-on" aria-label="Avisos" checked />
	<input type="checkbox" role="switch" class="t-switch" id="switch-off-disabled" aria-label="Avisos" disabled />
	<input type="checkbox" role="switch" class="t-switch" id="switch-on-disabled" aria-label="Avisos" checked disabled />

	<input type="checkbox" class="t-check" id="check-off" aria-label="Acepto" />
	<input type="checkbox" class="t-check" id="check-on" aria-label="Acepto" checked />
	<input type="checkbox" class="t-check" id="check-some" aria-label="Acepto" use:some />
	<input type="checkbox" class="t-check" id="check-wrong" aria-label="Acepto" aria-invalid="true" />
	<input type="checkbox" class="t-check" id="check-on-disabled" aria-label="Acepto" checked disabled />
	<input type="radio" class="t-radio" id="radio-on" aria-label="Uno" name="a" checked />
	<input type="radio" class="t-radio" id="radio-on-disabled" aria-label="Uno" name="b" checked disabled />

	{#each [['empty', 0], ['half', 50], ['full', 100]] as [name, value]}
		<div class="t-meter" style="width:200px"><span class="track" id="meter-{name}"><i style="width:{value}%"></i></span></div>
	{/each}

	<ol class="t-steps" style="width:240px"><li class="done" id="steps-done"></li><li id="steps-next"></li><li class="stop" id="steps-stop"></li></ol>
	<ol class="t-steps" style="width:240px"><li class="t-step t-step--info is-reached is-done" id="step-done"></li><li class="t-step t-step--info" id="step-next"></li></ol>
	<div class="t-tocbar-segs" id="segs-one" style="width:240px;padding:0"><i class="is-on"></i><i></i></div>
	<div class="t-tocbar-segs" id="segs-none" style="width:240px;height:3px;padding:0"><i></i><i></i></div>

	<button type="button" class="t-pill" id="pill" aria-pressed="false">Todos</button>
	<button type="button" class="t-pill" id="pill-on" aria-pressed="true">Todos</button>
	<button type="button" class="t-pill" id="pill-disabled" disabled>Todos</button>
	<span class="t-badge" id="badge">Nuevo</span>
	<button type="button" class="t-iconbtn" id="iconbtn" aria-label="Agregar">{@render icon()}</button>

	<div class="t-days" style="width:280px"><button type="button" aria-pressed="false" id="day">Lu</button><button type="button" aria-pressed="true" id="day-on">Lu</button></div>
	<div class="t-seg" id="seg" style="width:280px;--segs:2;--shown:0"><span class="t-seg-ind"></span><button type="button" aria-pressed="true" id="seg-button-on">Uno</button><button type="button" aria-pressed="false" id="seg-button">Uno</button></div>
	<div style="display:flex;gap:16px"><button type="button" class="t-swatch" id="swatch" aria-label="Rojo" aria-pressed="false" style="background:rgb(184, 38, 31)"></button><button type="button" class="t-swatch" id="swatch-on" aria-label="Rojo" aria-pressed="true" style="background:rgb(184, 38, 31)"></button></div>
	<div class="t-tiles" style="width:280px"><button type="button" class="t-tile" id="tile" aria-pressed="false"><b>M</b></button><button type="button" class="t-tile" id="tile-on" aria-pressed="true"><b>M</b></button></div>
	<label class="t-choice" id="choice" style="width:280px"><input type="radio" class="t-radio" name="c" /><span>Uno</span></label>
	<label class="t-choice" id="choice-on" style="width:280px"><input type="radio" class="t-radio" name="c" checked /><span>Uno</span></label>

	<input class="t-input" id="input" aria-label="Nombre" style="flex:none" />
	<input class="t-input is-error" id="input-wrong" aria-label="Nombre" style="flex:none" />
	<div class="t-stepper" id="stepper"><button type="button" aria-label="Menos">{@render icon()}</button><output>2</output></div>
	<div class="t-stepper is-error" id="stepper-wrong"><button type="button" aria-label="Menos">{@render icon()}</button><output>2</output></div>
	<div class="t-stepper t-stepper--field" id="stepper-field" style="width:280px;flex:none"><input aria-label="Monto" value="30" /></div>
	<div class="t-code-input" style="width:280px"><span id="code">1</span><span class="is-on" id="code-on"><i></i></span></div>
	<a class="t-link" id="link" href="#uno" onclick={(event) => event.preventDefault()}>Ver todo</a>

	<div class="t-card" id="card" style="width:280px"><p>Uno</p></div>
	<div class="t-card t-card--fixed" id="card-fixed" style="width:280px;height:80px"></div>
	<div class="t-card t-card--fixed" id="card-current" style="width:280px;height:80px" aria-current="true"></div>
	<div class="t-row" id="row" style="width:280px"><span>Uno</span></div>
	<a class="t-row" id="row-link" href="#dos" style="width:280px" onclick={(event) => event.preventDefault()}><span>Uno</span></a>
	<div class="t-group" id="group" style="width:280px"><div class="t-line"><span>Uno</span></div><div class="t-line" id="line"><span>Dos</span></div>
		<label class="t-line" id="line-check"><span>Tres</span><input type="checkbox" class="t-check" /></label></div>
	<div class="t-group" style="width:280px"><div class="t-dl"><a class="t-dl-row" href="#tres"><span>Uno</span></a><a class="t-dl-row" id="dl-row" href="#cuatro" onclick={(event) => event.preventDefault()}><span>Dos</span></a></div></div>
	<div class="t-notice t-notice--info" id="notice" style="width:280px">{@render icon()}<div>Uno</div></div>
	<div class="t-toast t-notice--success" id="toast" style="margin:0">{@render icon()}<span>Listo</span></div>
	<span class="t-skel t-skel--line" id="skel" style="width:200px"></span>
	<div class="t-img t-img--thumb" id="photo-empty"></div>
	<div class="t-upload" id="upload"></div>
	<div class="t-codeblock" id="codeblock" style="width:280px"><pre><code>uno</code></pre></div>
	<nav class="t-sidenav" id="sidenav"><a href="#a" id="nav"><span>Uno</span></a><a href="#b" id="nav-on" aria-current="page"><span>Uno</span></a></nav>
	<section class="t-sidepanel" id="sidepanel" style="width:280px">Uno</section>
	<div class="t-dots" style="margin:0"><span id="dot" aria-current="true"></span><span id="dot-other"></span></div>
	<button type="button" class="t-btn is-busy" id="busy"><i class="t-spin" id="spin"></i></button>
	<div class="t-stamps" style="width:280px"><span class="t-stamp" id="stamp"></span><span class="t-stamp is-on" id="stamp-on"></span></div>

	<div style="position:relative;width:280px;height:160px"><div class="t-sheet" id="sheet" style="position:absolute"><span class="grab" id="grab"></span>Uno</div></div>
	<div style="position:relative;width:280px;height:120px"><div class="t-dialog" id="dialog" style="position:absolute">Uno</div></div>
	<div style="position:relative;width:280px;height:120px">
		<div class="t-menu-wrap" style="right:auto"><div class="t-menu" id="menu" style="box-sizing:border-box"><i class="t-menu-shadow"></i><i class="t-menu-fill"></i>
			<div class="t-autocomplete-list"><button type="button" id="option-on" aria-selected="true" role="option"><span><mark>San</mark> José</span></button><button type="button" id="option" aria-selected="false" role="option"><span><mark>San</mark> José</span></button></div>
		</div></div>
	</div>
	<div class="t-times" id="times" style="width:160px"><div class="t-times-col"><span>Hora</span><div class="t-times-list"><div class="t-times-rows"><div id="time">10</div><div>11</div><div>12</div></div></div></div></div>
	<div class="t-cal" style="width:280px"><div class="t-cal-body" style="height:auto;display:flex"><button type="button" ><span id="cal-day">14</span></button><button type="button" aria-current="date"><span id="cal-today">14</span></button><button type="button" class="is-on"><span id="cal-on">14</span></button></div></div>
	<nav class="t-tabbar" style="width:240px;--tabs:2;--shown:0"><span class="t-tabbar-ind"></span><a href="#e" id="tab-on" aria-current="page">Uno</a><a href="#f">Uno</a></nav>
	<nav class="t-pagination" style="width:640px"><div class="t-pagination-row"><a href="#g">1</a><a href="#h" id="page-on" aria-current="page">2</a></div></nav>
	<div class="t-codeblock-tabs"><button type="button" role="tab" id="code-tab-on" aria-selected="true">Uno</button><button type="button" role="tab" aria-selected="false">Uno</button></div>
	<a class="t-palette-item" id="palette-on" role="option" href="#i" aria-selected="true" style="width:280px"><span class="t-palette-text"><b><mark>U</mark>no</b><small>Dos</small></span></a>

	<button type="button" class="t-notice t-notice--info t-notice--action" id="notice-button" style="width:280px;flex:none"><span>Uno</span></button>
	<div class="t-li-cards" style="width:280px"><div class="t-li" id="li-card"><span class="t-li-t">Uno</span></div><div class="t-li t-removed" id="li-removed"><span class="t-li-t"><span>Uno</span></span></div></div>
	<div class="t-sheet-head"><span></span><div><span class="t-sheet-sub" id="sheet-sub"><span class="t-badge t-badge--plain">Uno</span><span class="t-sheet-sub-sep"></span><span>Dos</span></span></div></div>
	<div class="t-card-head" style="width:280px"><div><span id="card-sub"><span class="t-badge t-badge--plain">Uno</span><span class="t-card-sub-sep"></span><span>Dos</span></span></div></div>
	<div class="t-row" style="width:280px"><span>Uno</span><span class="t-badge t-badge--compact" id="badge-compact" role="img" aria-label="Aprobada">{@render icon()}</span></div>
	<div class="t-crop-view" id="crop-view" style="width:200px;flex:none"><div class="t-crop-ring" id="crop-ring"></div></div>
	{#each ['', 'is-ok', 'is-error'] as state}
		<div class="t-code-input {state}" style="width:280px"><span id="code-one{state && `-${state}`}">1</span></div>
		<div class="t-stepper {state}" id="stepper-one{state && `-${state}`}"><button type="button" aria-label="Menos">{@render icon()}</button><output>2</output></div>
		<input class="t-input {state}" id="input-one{state && `-${state}`}" aria-label="Nombre" style="width:280px;flex:none" />
	{/each}
	<div class="t-scanner" style="width:280px;height:280px;flex:none"><div class="cam"></div><div class="t-scanner-mid"><svg class="t-scanner-vf" id="scanner-vf" viewBox="0 0 100 100" aria-hidden="true"><path d="M5 25V5H25M75 5H95V25M95 75V95H75M25 95H5V75" vector-effect="non-scaling-stroke" /></svg></div></div>

	<div class="t-steps-box" id="steps-box" style="width:280px">Uno</div>
	<ol class="t-steps t-steps--vertical" style="width:200px">{#each ['vstep-done', 'vstep-next', 'vstep-last'] as id, at}<li style="min-height:80px" class={['t-step t-step--info', at === 0 && 'is-reached is-done']} {id}><span class="t-step-t">Uno</span></li>{/each}</ol>
	<nav class="t-pagination" style="width:280px"><div class="t-pagination-row"><a href="#j" class="t-pagination-step" id="page-step" aria-label="Siguiente">{@render icon()}</a></div></nav>
	<div class="t-code t-code--compact" id="code-compact" style="width:280px">Uno</div>
	<div class="t-code t-code--card" id="code-card" style="width:280px">Uno</div>
	{#each [false, true] as on}
		<div class="t-opens" id={on ? 'opens-on' : 'opens'} style="width:280px"><label class="t-choice"><input type="radio" class="t-radio" name={on ? 'e' : 'd'} checked={on} /><span>Uno</span></label></div>
		<div class="t-meter t-progress t-progress--info" id={on ? 'progress-half' : 'progress-empty'} style="width:200px;--v:{on ? 50 : 0}%"><span></span><span class="track"><i></i></span></div>
		<div class="t-wrow" id={on ? 'wrow-on' : 'wrow'} style="width:280px;--t-cols:1fr" aria-current={on ? 'true' : undefined}><span>Uno</span></div>
	{/each}
	<div class="t-group" style="width:280px"><div class="t-line is-off" id="line-off"><span>Uno</span></div></div>
	<div class="t-dl" style="width:280px"><a class="t-dl-row is-off" id="dl-row-off" href="#k"><span>Uno</span></a></div>
	<div class="t-dl" style="width:280px"><div class="t-srow"><a class="t-dl-row" href="#l"><span>Uno</span></a></div><div class="t-srow" id="srow"><a class="t-dl-row" href="#m"><span>Dos</span></a></div></div>
	<dl class="t-dl" style="width:280px"><div><dt>Uno</dt></div><div id="dl-pair"><dt>Dos</dt></div></dl>
	<div class="t-group" style="width:280px"><div class="t-line"><span>Uno</span></div><div class="t-meters" id="meters"><div class="t-meter"><span><span>Dos</span></span></div></div></div>
	<div style="position:relative;width:280px;height:120px;overflow:hidden"><div class="t-actsheet" id="actsheet" style="position:absolute"><span class="grab" id="actsheet-grab"></span>Uno</div></div>
	<div class="t-headpill" id="headpill"><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Uno">{@render icon()}</button></div>
	<header class="t-header" id="header" style="width:280px"><nav><a href="#n" id="header-on" aria-current="page">Uno</a></nav></header>
	<span class="t-tipwrap" style="margin:40px 0 0 80px"><button type="button" class="t-btn">Uno</button><span class="t-tip is-on" id="tip">Dos</span></span>
	<footer class="t-foot" id="foot" style="width:280px">Uno</footer>
	<div style="position:relative;width:80px;height:40px"><span class="t-tabbar-badge" id="tabbar-badge">3</span></div>
	<span class="t-thumb-empty" id="thumb-empty"></span>
	<div style="position:relative;width:280px;height:120px"><div class="t-card-plate" id="card-plate">Uno</div></div>
	<nav class="t-sidenav is-collapsed" id="sidenav-collapsed"><span class="t-sidenav-group" id="nav-group">Uno</span></nav>
	<div class="t-week-head" style="width:280px"><span aria-current="date"><b id="week-today">4</b></span></div>
	<div style="display:flex;gap:8px;width:280px;height:120px"><div class="t-week-day" id="week-day" style="flex:1"><div class="t-week-ev" id="week-ev" style="top:8px"><b>Uno</b></div><div class="t-week-now" id="week-now" style="top:80px"></div></div><div class="t-week-day is-off" id="week-day-off" style="flex:1"></div></div>
	<button type="button" class="t-search" id="search"><span>Buscar</span></button>
	<nav class="t-toc" style="width:200px"><a href="#o" id="toc-on" aria-current="true">Uno</a><a href="#p" id="toc">Uno</a></nav>
	<button type="button" class="t-tocrow" id="tocrow" style="width:280px"><b>Uno</b></button>
	<div class="t-row t-row--open" id="row-open" style="width:280px"><button type="button" class="t-row-open">Uno</button></div>
</div>
