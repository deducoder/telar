<script lang="ts" module>
	export const piece = {
		title: 'Line items',
		board: '04b Line items',
		states: [
			'Line',
			'Several lines',
			'With total',
			'List with total',
			'Ran out'
		],
		checks: {
			'Line': '.t-li > .t-li-t > small',
			'Several lines': '.t-group > .t-li + .t-li',
			'With total': '.t-li-total .t-li-p',
			'List with total': '.t-items > .t-item + .t-item',
			'Ran out': '.t-li.t-li--edit.is-off .t-stepper button:disabled'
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
<State name="Ran out"><div class="t-group" style="width:100%"><div class="t-li t-li--edit is-off"><span class="t-img t-img--thumb"></span><div class="t-li-b"><div class="t-li-r"><span class="t-li-t"><span>Elemento tres</span></span><span class="t-li-p">$42</span></div><div class="t-stepper t-stepper--small"><button aria-label="Menos" disabled><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg></button><output>2</output><button aria-label="Más" disabled><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></div></div></div></State>
