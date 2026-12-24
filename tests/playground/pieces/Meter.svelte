<script lang="ts" module>
	export const piece = {
		title: 'Meter',
		board: '07 Feedback',
		states: [
			'Empty',
			'Half',
			'Almost full',
			'Full',
			'Several together'
		],
		checks: {
			'Empty': '.t-meter .track > i[style*="width: 0%"]',
			'Half': '.t-meter:not(.is-full) .track > i[style*="width: 50%"]',
			'Almost full': '.t-meter .track > i[style*="width: 96%"]',
			'Full': '.t-meter.is-full',
			'Several together': '.t-group > .t-line + .t-meters > .t-meter:nth-child(3)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Meter from '../../../components/Meter/Meter.svelte';
</script>

<State name="Empty"><Meter label="Fotos" value={0} max={50} valueLabel="0 de 50" /></State>
<State name="Half"><Meter label="Elementos" value={25} max={50} valueLabel="25 de 50" /></State>
<State name="Almost full"><Meter label="Elementos" value={48} max={50} valueLabel="48 de 50" /></State>
<State name="Full"><Meter label="Fotos" value={50} max={50} valueLabel="50 de 50 · lleno" /></State>
<State name="Several together"><div class="t-group"><div class="t-line"><span>Plan actual<small>Hasta el 2 de diciembre</small></span></div><div class="t-meters"><Meter label="Elementos" value={32} max={100} valueLabel="32 de 100" /><Meter label="Fotos" value={50} max={50} valueLabel="50 de 50 · lleno" /><Meter label="Espacios" value={7} max={30} valueLabel="7 de 30" /></div></div></State>
