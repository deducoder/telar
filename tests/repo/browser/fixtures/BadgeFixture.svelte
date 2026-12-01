<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:12px">
	<span class="t-badge" id="free">Free</span>
	<div class="t-row" id="row"><span>Row</span><span class="t-badge">Neutral</span><span class="t-badge t-badge--muted">Muted</span><span class="t-badge t-badge--accent">Accent</span></div>
	<div class="t-group" id="group"><span class="t-badge">Neutral</span></div>
	<div class="t-card" id="card"><span class="t-badge t-badge--muted">Muted</span></div>
	<button type="button" class="t-choice" id="choice"><span class="t-badge">Neutral</span></button>
	<div class="t-dl">
		<a class="t-dl-row t-dl-row--2" href="#" id="link-row"><span id="link-text"><b>Contacto</b><small>Detalle</small></span><span class="t-badge t-badge--success" id="link-badge"><svg id="link-icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="currentColor" /></svg><span id="link-label">Listo</span></span></a>
	</div>
	<div class="t-group" id="ends" style="width:328px">
		<div class="t-dl">
			<a class="t-dl-row" href="#" id="end-short"><span>Ana</span><span class="t-badge t-badge--success">Hecho</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
			<a class="t-dl-row" href="#" id="end-long"><span>Un grupo con un nombre bastante largo</span><span class="t-badge t-badge--warning">Requiere atención</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
			<a class="t-dl-row" href="#" id="end-bare"><span>Sin chevron</span><span class="t-badge t-badge--muted">En pausa</span></a>
			<div class="t-srow" id="end-menu"><a class="t-dl-row" href="#"><span>Con menú</span><span class="t-badge t-badge--danger">Falló</span></a><button type="button" class="t-iconbtn" aria-label="Opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Z" /></svg></button></div>
		</div>
	</div>
	<div class="t-group" id="narrow" style="width:288px">
		<div class="t-dl">
			<a class="t-dl-row" href="#" id="narrow-row"><span id="narrow-name">Un grupo con un nombre muy largo que no cabe en una sola línea</span><span class="t-badge t-badge--warning" id="narrow-badge">Requiere atención</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
		</div>
	</div>
	<div class="t-card" id="state-card" style="width:328px">
		<div class="t-card-head"><div><h4 id="state-title">Pedido</h4></div><span class="t-badge t-badge--success" id="state-badge">Hecho</span></div>
	</div>
	<div class="t-group" id="symbols" style="width:328px">
		<div class="t-dl">
			<a class="t-dl-row" href="#opened" id="sym-one"><span>Pedido 7F3K</span><span class="t-badge t-badge--compact t-badge--success" role="img" aria-label="Hecho" id="sym-badge"><svg class="t-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2" /></svg></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
			<a class="t-dl-row" href="#opened" id="sym-two"><span>Pedido 7F3J</span><span class="t-badge t-badge--compact t-badge--warning" role="img" aria-label="Requiere atención"><svg class="t-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2" /></svg></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
		</div>
	</div>
	<div class="t-line" id="line-row" style="width:328px"><span>Línea</span><span class="t-badge t-badge--muted" id="line-badge">En espera</span></div>
</div>
