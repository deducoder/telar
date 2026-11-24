<script lang="ts" module>
	export const piece = {
		title: 'Photo card that sells',
		board: '05 Surfaces',
		states: [
			'Default',
			'With promotion',
			'Unavailable',
			'Long name',
			'Grid',
			'Wide',
			'Description'
		],
		checks: {
			'Default': '.t-card--sell .t-card-foot-sell .t-card-price b',
			'With promotion': '.t-card-tag .t-badge--accent',
			'Unavailable': '.t-card-price.is-off',
			'Long name': '.t-card--sell h4',
			'Grid': '.t-card--sell .t-card-tag',
			'Wide': '.t-card--wide .t-card-foot-sell .t-btn--primary.t-btn--small',
			'Description': '.t-card--sell > .t-card-desc'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Default"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento uno</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="With promotion"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--accent">2x1</span></span></span><h4>Elemento uno</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b><s>$120</s></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Unavailable"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--muted">No disponible</span></span></span><h4>Elemento dos</h4><div class="t-card-foot-sell"><span class="t-card-price is-off"><b>$150</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Long name"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento con nombre largo que ocupa más de una línea en la tarjeta</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Grid"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px"><div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento con nombre largo que ocupa más de una línea</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div><div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento dos</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$35</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div><div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--accent">2x1</span></span></span><h4>Elemento tres</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b><s>$60</s></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div><div class="t-card t-card--photo t-card--sell"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--muted">No disponible</span></span></span><h4>Elemento cuatro</h4><div class="t-card-foot-sell"><span class="t-card-price is-off"><b>$25</b></span></div></div></div></State>
<State name="Wide"><div style="display:flex;flex-direction:column;gap:8px"><div class="t-sechead"><h3>Por tiempo limitado</h3><span>Hasta las 17:00</span></div><div class="t-card t-card--photo t-card--sell t-card--wide"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento destacado</h4><p class="t-card-desc">Descripción del elemento, en dos renglones como máximo.</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$95</b></span><button type="button" class="t-btn t-btn--primary t-btn--small">Agregar</button></div></div></div></State>
<State name="Description"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento uno</h4><p class="t-card-desc">Descripción del elemento que se corta en un renglón</p><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
