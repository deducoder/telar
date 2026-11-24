<script lang="ts" module>
	export const piece = {
		title: 'Skeleton',
		board: '05 Surfaces',
		states: [
			'Línea',
			'Línea corta',
			'Bloque',
			'Fila de lista cargando'
		],
		checks: {
			'Línea': '.t-skel.t-skel--line',
			'Línea corta': '.t-skel.t-skel--line',
			'Bloque': '.t-skel:not(.t-skel--line)',
			'Fila de lista cargando': 'div[aria-busy="true"] .t-skel'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Línea"><span class="t-skel t-skel--line" style="width:60%"></span></State>
<State name="Línea corta"><span class="t-skel t-skel--line" style="width:30%"></span></State>
<State name="Bloque"><span class="t-skel" style="height:96px"></span></State>
<State name="Fila de lista cargando"><div aria-busy="true" style="display:flex;gap:12px;align-items:center"><span class="t-skel" style="width:48px;height:48px"></span><span style="flex:1;display:flex;flex-direction:column;gap:8px"><span class="t-skel t-skel--line" style="width:220px"></span><span class="t-skel t-skel--line" style="width:120px"></span></span></div></State>
