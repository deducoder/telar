<script lang="ts" module>
	export const piece = {
		title: 'Section head',
		board: '04 Lists',
		states: [
			'Title',
			'With action',
			'With icon button',
			'Until when',
			'Section with help',
			'Section title with icon button'
		],
		checks: {
			'Title': '.t-sechead > h3',
			'With action': '.t-sechead > .t-link',
			'With icon button': '.t-sechead > .t-iconbtn[aria-label]',
			'Until when': '.t-sechead > span',
			'Section with help': '.t-section > h4 + .t-help',
			'Section title with icon button': '.t-section > .t-sechead > h4 + .t-iconbtn[aria-label]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Title"><div class="t-sechead"><h3>Elementos</h3></div></State>
<State name="With action"><div class="t-sechead"><h3>Elementos</h3><button type="button" class="t-link">Ver todos</button></div></State>
<State name="With icon button"><div class="t-sechead"><h3>Etiquetas</h3><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Agregar etiqueta"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></State>
<State name="Until when"><div class="t-sechead"><h3>Por tiempo limitado</h3><span>Hasta las 17:00</span></div></State>
<State name="Section with help"><section class="t-section"><h4>Sección uno</h4><p class="t-help">Detalle breve de la sección.</p></section></State>
<State name="Section title with icon button"><section class="t-section"><div class="t-sechead"><h4>Sección uno</h4><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Agregar elemento"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div><p class="t-help">Detalle breve de la sección.</p></section></State>
