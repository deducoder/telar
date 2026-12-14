<script lang="ts" module>
	export const piece = {
		title: 'Card with actions',
		board: '05 Surfaces',
		states: [
			'With title and action',
			'With badge',
			'With footer',
			'Current',
			'Overview'
		],
		checks: {
			'With title and action': '.t-card--act .t-card-head .t-iconbtn[aria-label]',
			'With badge': '.t-card-head > .t-badge',
			'With footer': '.t-card-foot .t-btn--primary',
			'Current': '.t-card--act[aria-current="true"]',
			'Overview': '.t-card--overview > .t-figs'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="With title and action"><article class="t-card t-card--act"><div class="t-card-head"><div><h4>Solicitud 1042</h4><span>Hoy, 14:30</span></div><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg></button></div><p class="t-card-sum">2 elementos · $180</p></article></State>
<State name="With badge"><article class="t-card t-card--act"><div class="t-card-head"><div><h4>Solicitud 1041</h4><span>Ayer</span></div><span class="t-badge t-badge--success">Aprobada</span></div><p class="t-card-sum">1 elemento · $95</p></article></State>
<State name="With footer"><article class="t-card t-card--act"><div class="t-card-head"><div><h4>Solicitud 1043</h4><span>Hoy, 16:10</span></div><span class="t-badge t-badge--warning">Pendiente</span></div><p class="t-card-sum">3 elementos · $265</p><div class="t-card-foot"><button type="button" class="t-btn t-btn--text">Rechazar</button><button type="button" class="t-btn t-btn--primary">Aceptar</button></div></article></State>
<State name="Current"><article class="t-card t-card--act" aria-current="true" tabindex="0"><div class="t-card-head"><div><h4>Solicitud 1044</h4><span>Hoy, 17:00</span></div></div><p class="t-card-sum">1 elemento · $60</p></article></State>
<State name="Overview"><article class="t-card t-card--act t-card--overview"><div class="t-card-head"><div><h4>Proyecto uno</h4><span><span class="t-badge t-badge--success t-badge--plain">Activo</span><span>· Revisión semanal</span></span></div><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Ajustes"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-120v-240h80v80h320v80H520v80h-80Zm-320-80v-80h240v80H120Zm160-160v-80H120v-80h160v-80h80v240h-80Zm160-80v-80h400v80H440Zm160-160v-240h80v80h160v80H680v80h-80Zm-480-80v-80h400v80H120Z" /></svg></button></div><dl class="t-figs"><div><dt>Personas</dt><dd>128</dd></div><div><dt>Hoy</dt><dd>14</dd></div><div><dt>Completas</dt><dd>9</dd></div></dl></article></State>
