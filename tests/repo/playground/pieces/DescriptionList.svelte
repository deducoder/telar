<script lang="ts" module>
	export const piece = {
		title: 'Description list',
		board: '04 Lists',
		states: [
			'Terms and values',
			'Link row',
			'Row hover',
			'Row pressed',
			'Row focus',
			'Row disabled',
			'Two-line row'
		],
		checks: {
			'Terms and values': '.t-dl > div > dt + dd',
			'Link row': '.t-dl-row .v',
			'Row hover': '.t-dl-row.is-hover',
			'Row pressed': '.t-dl-row.is-active',
			'Row focus': '.t-dl-row.is-focus',
			'Row disabled': '.t-dl-row.is-off',
			'Two-line row': '.t-dl-row--2 > span > small'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Terms and values"><div class="t-group"><dl class="t-dl"><div><dt>Subtotal</dt><dd>$180</dd></div><div><dt>Envío</dt><dd>$40</dd></div><div><dt>Total</dt><dd>$220</dd></div></dl></div></State>
<State name="Link row"><div class="t-group"><div class="t-dl"><a class="t-dl-row" href="#envio"><span>Dirección de envío</span><span class="v">Centro</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a><a class="t-dl-row" href="#pago"><span>Forma de pago</span><span class="v">Tarjeta</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row hover"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-hover" href="#envio"><span>Dirección de envío</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row pressed"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-active" href="#envio"><span>Dirección de envío</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row focus"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-focus" href="#envio"><span>Dirección de envío</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row disabled"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-off" href="#envio"><span>Factura</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Two-line row"><div class="t-group"><div class="t-dl"><a class="t-dl-row t-dl-row--2" href="#envio"><span><b>Dirección de envío</b><small>Calle Reforma 120, Centro</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
