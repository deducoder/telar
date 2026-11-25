<script lang="ts" module>
	export const piece = {
		title: 'Line items',
		board: '04b Line items',
		states: [
			'Line',
			'Several lines',
			'With total',
			'List with total'
		],
		checks: {
			'Line': '.t-li > .t-li-t > small',
			'Several lines': '.t-group > .t-li + .t-li',
			'With total': '.t-li-total .t-li-p',
			'List with total': '.t-items > .t-item + .t-item'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Line"><div class="t-group"><div class="t-li"><span class="t-li-t">Elemento uno<small>Detalle breve</small></span><span class="t-li-p">$170</span></div></div></State>
<State name="Several lines"><div class="t-group"><div class="t-li"><span class="t-li-t">Elemento uno<small>Detalle breve</small></span><span class="t-li-p">$170</span></div><div class="t-li"><span class="t-li-t">Elemento dos<small>Detalle breve</small></span><span class="t-li-p">$150</span></div></div></State>
<State name="With total"><div class="t-group"><div class="t-li"><span class="t-li-t">Elemento uno</span><span class="t-li-p">$170</span></div></div><div class="t-li-total" style="margin-top:12px"><span class="t-li-t">Total</span><span class="t-li-p">$170</span></div></State>
<State name="List with total"><div class="t-items"><div class="t-item"><i>2×</i><span>Elemento uno<small>Detalle breve</small></span></div><div class="t-item"><i>1×</i><span>Elemento dos</span></div></div><div class="t-total" style="margin-top:16px"><div>Total<small>Incluye extras</small></div><span>$320</span></div></State>
