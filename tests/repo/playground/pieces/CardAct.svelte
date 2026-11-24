<script lang="ts" module>
	export const piece = {
		title: 'Card with actions',
		board: '05 Surfaces',
		states: [
			'Con título y acción',
			'Con etiqueta',
			'Con pie',
			'Actual'
		],
		checks: {
			'Con título y acción': '.t-card--act .t-card-head .t-iconbtn[aria-label]',
			'Con etiqueta': '.t-card-head > .t-badge',
			'Con pie': '.t-card-foot .t-btn--primary',
			'Actual': '.t-card--act[aria-current="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Con título y acción"><article class="t-card t-card--act"><div class="t-card-head"><div><h4>Pedido 1042</h4><span>Hoy, 14:30</span></div><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg></button></div><p class="t-card-sum">2 productos · $180</p></article></State>
<State name="Con etiqueta"><article class="t-card t-card--act"><div class="t-card-head"><div><h4>Pedido 1041</h4><span>Ayer</span></div><span class="t-badge t-badge--success">Entregado</span></div><p class="t-card-sum">1 producto · $95</p></article></State>
<State name="Con pie"><article class="t-card t-card--act"><div class="t-card-head"><div><h4>Pedido 1043</h4><span>Hoy, 16:10</span></div><span class="t-badge t-badge--warning">Pendiente</span></div><p class="t-card-sum">3 productos · $265</p><div class="t-card-foot"><button type="button" class="t-btn t-btn--text">Rechazar</button><button type="button" class="t-btn t-btn--primary">Aceptar</button></div></article></State>
<State name="Actual"><article class="t-card t-card--act" aria-current="true" tabindex="0"><div class="t-card-head"><div><h4>Pedido 1044</h4><span>Hoy, 17:00</span></div></div><p class="t-card-sum">1 producto · $60</p></article></State>
