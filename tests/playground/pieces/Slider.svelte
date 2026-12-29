<script lang="ts" module>
	export const piece = {
		title: 'Slider',
		board: 'Slider',
		states: [
			'Default',
			'Free',
			'List',
			'Range',
			'Value over the circle',
			'With buttons',
			'Marks',
			'Origin',
			'Texts at the ends',
			'Small',
			'Pressed',
			'Focus',
			'Help',
			'Error',
			'Disabled',
			'Long text'
		],
		checks: {
			'Default': '.t-slider--steps input[aria-valuetext="20 km"]',
			'Free': '.t-slider:not(.t-slider--steps)',
			'List': '.t-slider--list .t-slider-names>.is-last',
			'Range': '.t-slider--range[role="group"] .t-slider-thumb',
			'Value over the circle': '.t-slider-over>.t-slider-value',
			'With buttons': '.t-slider--sides .t-slider-go:disabled',
			'Marks': '.t-slider-on>.t-slider-mark',
			'Origin': '.t-slider--from',
			'Texts at the ends': '.t-slider-ends',
			'Small': '.t-slider--small.t-slider--sides',
			'Pressed': 'input.is-active+.t-slider-thumb',
			'Focus': 'input.is-focus+.t-slider-thumb',
			'Help': '.t-slider .t-help',
			'Error': '.t-slider input[aria-invalid="true"]',
			'Disabled': '.t-slider input:disabled',
			'Long text': '.t-slider-over>.t-slider-value'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Slider from '../../../components/Slider/Slider.svelte';

	const NOTICES = [{ value: 5, label: '5 min' }, { value: 15, label: '15' }, { value: 30, label: '30' }, { value: 60, label: '1 h' }, { value: 1440, label: '1 día' }];
	const km = (value: number) => `${value} km`;
	/** Its control, held in a state of the pointer or the keyboard. */
	const held = (name: string) => (line: HTMLElement) => {
		for (const one of line.querySelectorAll('input')) one.classList.add(name);
	};
</script>

<State name="Default"><div class="line"><Slider label="Distancia" max={50} value={20} valueText={km} /></div></State>
<State name="Free"><div class="line"><Slider label="Zoom" min={1} max={4} step="any" decimals={1} value={2.2} /></div></State>
<State name="List"><div class="line"><Slider label="Aviso antes" values={NOTICES} value={30} marks={NOTICES} /></div></State>
<State name="Range"><div class="line"><Slider range label="Precio" max={2000} step={50} type="money" decimals={0} startLabel="Desde" endLabel="Hasta" start={400} end={1200} /></div></State>
<State name="Value over the circle"><div class="line"><Slider label="Distancia" max={50} value={18} valuePlace="thumb" valueText={km} /><Slider label="Distancia" max={50} value={50} valuePlace="thumb" valueText={km} /></div></State>
<State name="With buttons"><div class="line"><Slider label="Distancia" min={1} max={50} value={12} buttons valueText={km} /><Slider label="Distancia" min={1} max={50} value={1} buttons valueText={km} /></div></State>
<State name="Marks"><div class="line"><Slider label="Avance" step={5} value={50} type="percent" marks={[0, 25, 50, 75, 100].map((value) => ({ value, label: String(value) }))} /></div></State>
<State name="Origin"><div class="line"><Slider label="Brillo" min={-50} max={50} step={5} value={20} origin={0} /><Slider label="Brillo" min={-50} max={50} step={5} value={-30} origin={0} /></div></State>
<State name="Texts at the ends"><div class="line"><Slider label="Prioridad" max={10} value={6} startText="Más barato" endText="Más rápido" /></div></State>
<State name="Small"><div class="line"><Slider size="small" label="Distancia" max={50} step={10} value={20} marks valueText={km} /><Slider size="small" label="Distancia" max={50} value={18} buttons valueText={km} /><Slider size="small" label="Distancia" max={50} value={18} buttons valuePlace="thumb" valueText={km} /></div></State>
<State name="Pressed"><div class="line" {@attach held('is-active')}><Slider label="Distancia" max={50} value={20} valueText={km} /><Slider size="small" label="Distancia" max={50} value={20} valueText={km} /></div></State>
<State name="Focus"><div class="line" {@attach held('is-focus')}><Slider label="Distancia" max={50} value={20} valueText={km} /><Slider size="small" label="Distancia" max={50} value={20} valueText={km} /></div></State>
<State name="Help"><div class="line"><Slider label="Distancia" max={50} value={20} help="Desde donde estás." valueText={km} /></div></State>
<State name="Error"><div class="line"><Slider label="Distancia" max={50} value={0} error="No hay nada tan cerca." valueText={km} /></div></State>
<State name="Disabled"><div class="line"><Slider label="Volumen" value={60} type="percent" disabled /></div></State>
<State name="Long text"><div class="line" style="width:200px"><Slider label="Hasta dónde quieres que busquemos algo para ti" max={50} value={20} valueText={(value) => `${value} kilómetros desde tu casa`} /><Slider label="Distancia" max={50} value={48} valuePlace="thumb" valueText={(value) => `${value} kilómetros desde la puerta de tu casa`} /></div></State>

<style>
	.line {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 24px;
		max-width: 328px;
	}
</style>
