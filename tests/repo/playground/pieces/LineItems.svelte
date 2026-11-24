<script lang="ts" module>
	export const piece = {
		title: 'Line items',
		board: '04 Lists',
		states: [
			'Renglón',
			'Varios renglones',
			'Con total',
			'Lista con total'
		],
		checks: {
			'Renglón': '.t-li > .t-li-t > small',
			'Varios renglones': '.t-group > .t-li + .t-li',
			'Con total': '.t-li-total .t-li-p',
			'Lista con total': '.t-items > .t-item + .t-item'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Renglón"><div class="t-group"><div class="t-li"><span class="t-li-t">Taza de barro<small>2 piezas</small></span><span class="t-li-p">$170</span></div></div></State>
<State name="Varios renglones"><div class="t-group"><div class="t-li"><span class="t-li-t">Taza de barro<small>2 piezas</small></span><span class="t-li-p">$170</span></div><div class="t-li"><span class="t-li-t">Jarra grande<small>1 pieza</small></span><span class="t-li-p">$150</span></div></div></State>
<State name="Con total"><div class="t-group"><div class="t-li"><span class="t-li-t">Taza de barro</span><span class="t-li-p">$170</span></div></div><div class="t-li-total" style="margin-top:12px"><span class="t-li-t">Total</span><span class="t-li-p">$170</span></div></State>
<State name="Lista con total"><div class="t-items"><div class="t-item"><i>2×</i><span>Taza de barro<small>Esmaltada</small></span></div><div class="t-item"><i>1×</i><span>Jarra grande</span></div></div><div class="t-total" style="margin-top:16px"><div>Total<small>Incluye envío</small></div><span>$320</span></div></State>
