<script lang="ts" module>
	export const piece = {
		title: 'Pill',
		board: '02 Selection',
		states: ['Default', 'Active', 'Hover', 'Disabled', 'Scrolling row', 'Following row'],
		checks: {
			'Default': 'button.t-pill[aria-pressed="false"]:not(.is-hover):not(:disabled)',
			'Active': 'button.t-pill[aria-pressed="true"]',
			'Hover': 'button.t-pill.is-hover',
			'Disabled': 'button.t-pill:disabled',
			'Scrolling row': '.t-pills--scroll > button.t-pill[aria-pressed="true"]',
			'Following row': 'nav.t-pills--follow > a.t-pill.is-on[aria-current="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Default"><button type="button" class="t-pill" aria-pressed="false">Todos</button></State>
<State name="Active"><button type="button" class="t-pill" aria-pressed="true">Recientes</button></State>
<State name="Hover"><button type="button" class="t-pill is-hover" aria-pressed="false">Otra</button></State>
<State name="Disabled"><button type="button" class="t-pill" aria-pressed="false" disabled>No disponible</button></State>
<State name="Scrolling row"><div style="width:328px;margin-inline:16px"><div class="t-pills--scroll" role="group" aria-label="Secciones"><button type="button" class="t-pill" aria-pressed="true">Todo</button><button type="button" class="t-pill" aria-pressed="false">Destacados</button><button type="button" class="t-pill" aria-pressed="false">Temporada</button><button type="button" class="t-pill" aria-pressed="false">Paquetes</button><button type="button" class="t-pill" aria-pressed="false">Sección uno</button></div></div></State>
<State name="Following row"><div style="width:328px;margin-inline:16px"><nav class="t-pills--scroll t-pills--follow" aria-label="En esta página"><a class="t-pill is-on" aria-current="true" href="#destacados">Destacados</a><a class="t-pill" href="#seccion-uno">Sección uno</a><a class="t-pill" href="#seccion-dos">Sección dos</a><a class="t-pill" href="#seccion-tres">Sección tres</a></nav></div></State>
