<script lang="ts" module>
	export const piece = {
		title: 'Description list',
		board: '04 Lists',
		states: [
			'Términos y valores',
			'Fila con enlace',
			'Fila con hover',
			'Fila presionada',
			'Fila con foco',
			'Fila apagada',
			'Fila de dos renglones'
		],
		checks: {
			'Términos y valores': '.t-dl > div > dt + dd',
			'Fila con enlace': '.t-dl-row .v',
			'Fila con hover': '.t-dl-row.is-hover',
			'Fila presionada': '.t-dl-row.is-active',
			'Fila con foco': '.t-dl-row.is-focus',
			'Fila apagada': '.t-dl-row.is-off',
			'Fila de dos renglones': '.t-dl-row--2 > span > small'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Términos y valores"><div class="t-group"><dl class="t-dl"><div><dt>Subtotal</dt><dd>$180</dd></div><div><dt>Envío</dt><dd>$40</dd></div><div><dt>Total</dt><dd>$220</dd></div></dl></div></State>
<State name="Fila con enlace"><div class="t-group"><div class="t-dl"><a class="t-dl-row" href="#envio"><span>Dirección de envío</span><span class="v">Centro</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a><a class="t-dl-row" href="#pago"><span>Forma de pago</span><span class="v">Tarjeta</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Fila con hover"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-hover" href="#envio"><span>Dirección de envío</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Fila presionada"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-active" href="#envio"><span>Dirección de envío</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Fila con foco"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-focus" href="#envio"><span>Dirección de envío</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Fila apagada"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-off" href="#envio"><span>Factura</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Fila de dos renglones"><div class="t-group"><div class="t-dl"><a class="t-dl-row t-dl-row--2" href="#envio"><span><b>Dirección de envío</b><small>Calle Reforma 120, Centro</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
