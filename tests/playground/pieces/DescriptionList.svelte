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
			'Two-line row',
			'Row with a button'
		],
		checks: {
			'Terms and values': '.t-dl > div > dt + dd',
			'Link row': '.t-dl-row .v',
			'Row hover': '.t-dl-row.is-hover',
			'Row pressed': '.t-dl-row.is-active',
			'Row focus': '.t-dl-row.is-focus',
			'Row disabled': '.t-dl-row.is-off',
			'Two-line row': '.t-dl-row--2 > span > small',
			'Row with a button': 'div.t-dl-row > span + button.t-iconbtn[aria-label]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Terms and values"><div class="t-group"><dl class="t-dl"><div><dt>Detalle uno</dt><dd>$120</dd></div><div><dt>Detalle dos</dt><dd>$60</dd></div><div><dt>Total</dt><dd>$180</dd></div></dl></div></State>
<State name="Link row"><div class="t-group"><div class="t-dl"><a class="t-dl-row" href="#datos"><span>Datos de acceso</span><span class="v">Detalle</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a><a class="t-dl-row" href="#idioma"><span>Idioma</span><span class="v">Español</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row hover"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-hover" href="#datos"><span>Datos de acceso</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row pressed"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-active" href="#datos"><span>Datos de acceso</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row focus"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-focus" href="#datos"><span>Datos de acceso</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row disabled"><div class="t-group"><div class="t-dl"><a class="t-dl-row is-off" href="#datos"><span>No disponible</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Two-line row"><div class="t-group"><div class="t-dl"><a class="t-dl-row t-dl-row--2" href="#datos"><span><b>Datos de acceso</b><small>Detalle breve</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></div></div></State>
<State name="Row with a button"><div class="t-group"><div class="t-dl"><div class="t-dl-row t-dl-row--2"><span><b>Detalle uno</b><small>$45</small></span><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Quitar Detalle uno"><svg class="t-ico" width="24" height="24" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg></button></div><div class="t-dl-row t-dl-row--2"><span><b>Detalle dos</b><small>$35</small></span><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Quitar Detalle dos"><svg class="t-ico" width="24" height="24" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg></button></div></div></div></State>
