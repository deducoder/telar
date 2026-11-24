<script lang="ts" module>
	export const piece = {
		title: 'Meter',
		board: '05 Surfaces',
		states: [
			'Empty',
			'Half',
			'Almost full',
			'Full',
			'Several together'
		],
		checks: {
			'Empty': '.t-meter .track > i[style*="width:0%"]',
			'Half': '.t-meter:not(.is-full) .track > i[style*="width:50%"]',
			'Almost full': '.t-meter .track > i[style*="width:96%"]',
			'Full': '.t-meter.is-full',
			'Several together': '.t-group > .t-line + .t-meters > .t-meter:nth-child(3)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Empty"><div class="t-meter"><span><span>Fotos</span><span>0 de 50</span></span><span class="track"><i style="width:0%"></i></span></div></State>
<State name="Half"><div class="t-meter"><span><span>Productos</span><span>25 de 50</span></span><span class="track"><i style="width:50%"></i></span></div></State>
<State name="Almost full"><div class="t-meter"><span><span>Productos</span><span>48 de 50</span></span><span class="track"><i style="width:96%"></i></span></div></State>
<State name="Full"><div class="t-meter is-full"><span><span>Fotos</span><span>50 de 50 · lleno</span></span><span class="track"><i style="width:100%"></i></span></div></State>
<State name="Several together"><div class="t-group"><div class="t-line"><span>Plan actual<small>Hasta el 2 de diciembre</small></span></div><div class="t-meters"><div class="t-meter"><span><span>Elementos</span><span>32 de 100</span></span><span class="track"><i style="width:32%"></i></span></div><div class="t-meter is-full"><span><span>Fotos</span><span>50 de 50 · lleno</span></span><span class="track"><i style="width:100%"></i></span></div><div class="t-meter"><span><span>Espacios</span><span>7 de 30</span></span><span class="track"><i style="width:23%"></i></span></div></div></div></State>
