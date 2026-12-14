<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const IMG = 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm40-80h480L570-480 450-320l-90-120-120 160Z';
	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
</script>

{#snippet add()}
	<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:24px">
	<div style="display:flex;flex-direction:column;gap:8px">
		<div class="t-row t-row--sell" id="r1"><span class="ph t-img t-img--thumb"></span><span class="t-row-b"><span class="t-row-n">Elemento uno</span></span><span class="t-row-price"><b>$18</b></span>{@render add()}</div>
		<div class="t-row t-row--sell" id="r2"><span class="t-thumb-empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMG} /></svg></span><span class="t-row-b"><span class="t-row-n" id="long">Elemento dos con un nombre muy largo que no cabe en una línea</span></span><span class="t-row-price"><b>$35</b></span>{@render add()}</div>
		<div class="t-row t-row--sell" id="r3"><span class="ph t-img t-img--thumb"></span><span class="t-row-b"><span class="t-row-n">Elemento tres</span><span class="t-row-tags"><span class="t-badge t-badge--accent">2x1</span></span></span><span class="t-row-price"><b id="now">$45</b><s id="was">$60</s></span>{@render add()}</div>
		<div class="t-row t-row--sell" id="r4"><span class="ph t-img t-img--thumb"></span><span class="t-row-b"><span class="t-row-n">Elemento cuatro</span><span class="t-row-tags"><span class="t-badge t-badge--muted" id="off-badge">No disponible</span></span></span><span class="t-row-price is-off" id="off-price"><b>$25</b></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg></div>
	</div>
	<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
		<div class="t-card t-card--photo t-card--sell" id="c1"><span class="t-card-ph"><span class="ph t-img"></span></span><h4 id="c1h">Elemento con nombre largo que pasa de dos renglones y se corta</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span>{@render add()}</div></div>
		<div class="t-card t-card--photo t-card--sell" id="c2"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--accent" id="promo">2x1</span></span></span><h4 id="c2h">Corto</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b><s>$60</s></span>{@render add()}</div></div>
		<div class="t-card t-card--photo t-card--sell" id="c3"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--muted" id="c-off">No disponible</span></span></span><h4>Elemento cuatro</h4><div class="t-card-foot-sell"><span class="t-card-price is-off" id="c-off-price"><b>$25</b></span></div></div>
	</div>
	<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
		<div class="t-card t-card--photo t-card--sell" id="n1"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Con foto</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span>{@render add()}</div></div>
		<div class="t-card t-card--photo t-card--sell" id="n2"><span class="t-card-ph"><span class="ph t-img t-img--empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMG} /></svg></span></span><h4>Sin foto</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span>{@render add()}</div></div>
	</div>
	<div class="t-card t-card--photo t-card--sell t-card--side t-card--side-sm" id="n3"><span class="t-card-ph"><span class="ph t-img t-img--empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMG} /></svg></span></span><div class="t-card-b"><h4>Sin foto</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span>{@render add()}</div></div></div>
	<div class="t-card t-card--photo t-card--sell t-card--side t-card--side-sm" id="n4"><span class="t-card-ph"><span class="ph t-img"></span></span><div class="t-card-b"><h4>Con foto</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span>{@render add()}</div></div></div>
	<div class="t-card t-card--photo t-card--sell t-card--side" id="n5"><span class="t-card-ph"><span class="ph t-img t-img--empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMG} /></svg></span></span><div class="t-card-b"><h4>Sin foto</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span>{@render add()}</div></div></div>
	<div class="t-card t-card--photo t-card--sell t-card--side" id="n6"><span class="t-card-ph"><span class="ph t-img"></span></span><div class="t-card-b"><h4>Con foto</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span>{@render add()}</div></div></div>
	<div class="t-card t-card--photo t-card--sell t-card--wide" id="n7" style="width:358px"><span class="t-card-ph"><span class="ph t-img"></span></span><div class="t-card-plate"><h4>Destacado</h4><p class="t-card-desc">Descripción del elemento, en dos renglones como máximo.</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$95</b></span>{@render add()}</div></div></div>
	<div class="t-card t-card--photo t-card--sell t-card--wide" id="n8" style="width:358px"><span class="t-card-ph"><span class="ph t-img t-img--empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMG} /></svg></span></span><div class="t-card-plate"><h4>Destacado</h4><p class="t-card-desc">Descripción del elemento, en dos renglones como máximo.</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$95</b></span>{@render add()}</div></div></div>
	<div class="t-card t-card--photo t-card--sell t-card--wide" id="n9" style="width:358px"><span class="t-card-ph"><span class="ph t-img t-img--empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMG} /></svg></span></span><div class="t-card-plate"><h4>Destacado</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$95</b></span>{@render add()}</div></div></div>
	<div style="display:flex;flex-direction:column;gap:8px">
		<div class="t-row t-row--sell" id="l1"><span class="ph t-img t-img--thumb"></span><a class="t-row-b" href="#p1"><span class="t-row-n">Elemento uno</span><small>Descripción breve</small></a><span class="t-row-price"><b>$18</b></span>{@render add()}</div>
	</div>
	<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
		<div class="t-card t-card--photo t-card--sell" id="l2"><a class="t-card-ph" href="#p2"><span class="ph t-img"></span></a><h4><a href="#p2" id="l2h">Corto</a></h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b></span>{@render add()}</div></div>
	</div>
</div>
