<script lang="ts" module>
	export const piece = {
		title: 'Meter',
		board: '05 Surfaces',
		states: [
			'Vacío',
			'A la mitad',
			'Casi lleno',
			'Lleno',
			'Varios juntos'
		],
		checks: {
			'Vacío': '.t-meter .track > i[style*="width:0%"]',
			'A la mitad': '.t-meter:not(.is-full) .track > i[style*="width:50%"]',
			'Casi lleno': '.t-meter .track > i[style*="width:96%"]',
			'Lleno': '.t-meter.is-full',
			'Varios juntos': '.t-group > .t-line + .t-meters > .t-meter:nth-child(3)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Vacío"><div class="t-meter"><span><span>Fotos</span><span>0 de 50</span></span><span class="track"><i style="width:0%"></i></span></div></State>
<State name="A la mitad"><div class="t-meter"><span><span>Productos</span><span>25 de 50</span></span><span class="track"><i style="width:50%"></i></span></div></State>
<State name="Casi lleno"><div class="t-meter"><span><span>Productos</span><span>48 de 50</span></span><span class="track"><i style="width:96%"></i></span></div></State>
<State name="Lleno"><div class="t-meter is-full"><span><span>Fotos</span><span>50 de 50 · lleno</span></span><span class="track"><i style="width:100%"></i></span></div></State>
<State name="Varios juntos"><div class="t-group"><div class="t-line"><span>Plan actual<small>Hasta el 2 de diciembre</small></span></div><div class="t-meters"><div class="t-meter"><span><span>Elementos</span><span>32 de 100</span></span><span class="track"><i style="width:32%"></i></span></div><div class="t-meter is-full"><span><span>Fotos</span><span>50 de 50 · lleno</span></span><span class="track"><i style="width:100%"></i></span></div><div class="t-meter"><span><span>Espacios</span><span>7 de 30</span></span><span class="track"><i style="width:23%"></i></span></div></div></div></State>
