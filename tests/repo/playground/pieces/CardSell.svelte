<script lang="ts" module>
	export const piece = {
		title: 'Photo card that sells',
		board: '05 Surfaces',
		states: [
			'Normal',
			'Con promoción',
			'No disponible',
			'Nombre largo'
		],
		checks: {
			'Normal': '.t-card--sell .t-card-foot-sell .t-card-price b',
			'Con promoción': '.t-card-tag .t-badge--accent',
			'No disponible': '.t-card-price.is-off',
			'Nombre largo': '.t-card--sell h4'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Normal"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Taza de barro</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Con promoción"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--accent">2x1</span></span></span><h4>Taza de barro</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b><s>$120</s></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="No disponible"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--muted">No disponible</span></span></span><h4>Jarra grande</h4><div class="t-card-foot-sell"><span class="t-card-price is-off"><b>$150</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
<State name="Nombre largo"><div class="t-card t-card--photo t-card--sell" style="width:180px"><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Taza de barro esmaltada hecha a mano en Oaxaca con acabado artesanal</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></State>
