<script lang="ts">
	// The measures of the buttons and of what stays as it is around them, drawn with the classes alone. `part` picks a fixed layer
	let { theme = 'light', part = '', end = '' }: { theme?: string; part?: string; end?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	{#if part === 'dialog'}
		<div class="t-dialog" id="dialog">
			<h4>¿Eliminar este proyecto?</h4>
			<p>No se puede deshacer.</p>
			<div class="t-decide"><button type="button" class="t-btn t-btn--secondary">Cancelar</button><button type="button" class="t-btn t-btn--destructive">Eliminar</button></div>
		</div>
	{:else if part === 'sheet'}
		<div class="t-sheet" id="sheet">
			<div class="t-sheet-head" id="sheet-head"><span></span><div><h4>Editar horario</h4></div><span></span></div>
			<div class="body">
				<div class="t-field"><label class="t-label" for="sheet-field">Nombre</label><input class="t-input" id="sheet-field" /></div>
				<button type="button" class="t-btn t-btn--primary t-btn--block">Guardar</button>
			</div>
		</div>
	{:else if part === 'sheet-end'}
		<!-- A sheet whose content fits and ends in a small button: the add button, or the pair of a place -->
		<div class="t-sheet" id="sheet">
			<div class="t-sheet-head"><span></span><div><h4>Editar horario</h4></div><span></span></div>
			<div class="body" id="body">
				<p style="margin:0">Lunes a viernes.</p>
				{#if end === 'add'}
					<div class="t-add"><button type="button" class="t-btn t-btn--text t-btn--small" id="last">Agregar turno</button></div>
				{:else}
					<div class="t-place"><div class="t-place-text"><span>Calle Uno 210</span></div><div class="t-decide"><button type="button" class="t-btn t-btn--text t-btn--small" id="last">Llamar</button></div></div>
				{/if}
			</div>
		</div>
	{:else if part === 'fixed'}
		<!-- Fixed cards: one with its two answers and one with the help that stands in their place -->
		<div style="width:360px;padding:16px;display:flex;flex-direction:column;gap:12px">
			<article class="t-card t-card--act t-card--fixed"><div class="t-card-foot" id="fixed-foot"><button type="button" class="t-btn t-btn--secondary" id="fixed-no">Rechazar</button><button type="button" class="t-btn t-btn--primary" id="fixed-yes">Aceptar</button></div></article>
			<article class="t-card t-card--act t-card--fixed"><div class="t-card-foot" id="help-foot"><span class="t-help">Se entrega con su código</span></div></article>
		</div>
	{:else if part === 'menu'}
		<div class="t-menu" id="menu" style="width:240px"><button type="button" id="option">Editar</button><button type="button">Duplicar</button></div>
	{:else if part === 'buttons'}
		<div style="display:flex;flex-direction:column;align-items:flex-start;gap:16px;padding:16px">
			<button type="button" class="t-btn t-btn--primary" id="primary">Guardar</button>
			<button type="button" class="t-btn t-btn--text t-btn--flush" id="flush">Quitar</button>
			<button type="button" class="t-btn t-btn--secondary t-btn--small" id="small">Ver todo</button>
			<button type="button" class="t-btn t-btn--text t-btn--small t-btn--flush" id="flush-small">Quitar</button>
			<button type="button" class="t-btn t-btn--tonal t-btn--small t-btn--icon" id="small-icon"><svg class="t-ico" id="ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg>Agregar</button>
			<article class="t-card t-card--act" style="align-self:stretch">
				<div class="t-card-foot"><button type="button" class="t-btn t-btn--secondary" id="card-no">Rechazar</button><button type="button" class="t-btn t-btn--primary" id="card-yes">Aceptar</button></div>
			</article>
			<div class="t-card t-card--photo t-card--sell" style="width:220px">
				<div class="t-card-foot-sell"><button type="button" class="t-btn t-btn--primary" id="sell">Pedir</button></div>
			</div>
		</div>
	{:else}
		<div style="display:flex;flex-direction:column;gap:16px;padding:16px">
			<div class="t-field"><label class="t-label" for="field">Nombre</label><input class="t-input" id="field" /></div>
			<label class="t-choice" id="choice"><input class="t-check" type="checkbox" /><span>Por correo</span></label>
			<label class="t-choice" id="checked"><input class="t-check" type="checkbox" checked /><span>Por mensaje</span></label>
			<label class="t-choice" id="radio"><input class="t-radio" type="radio" checked /><span>Por teléfono</span></label>
			<div class="t-tabbar" id="tabbar" style="--tabs:2"><a href="#uno">Uno</a><a href="#dos">Dos</a></div>
			<header class="t-header" id="header"><b>Elementos</b><button type="button" class="t-btn t-btn--text">Salir</button></header>
			<div class="t-sumbar" id="sumbar"><div class="t-sumbar-t"><b>2 elementos</b><small>$95</small></div><button type="button" class="t-btn t-btn--primary">Continuar</button></div>
		</div>
	{/if}
</div>
