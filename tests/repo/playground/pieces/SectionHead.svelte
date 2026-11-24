<script lang="ts" module>
	export const piece = {
		title: 'Section head',
		board: '04 Lists',
		states: [
			'Title',
			'With action',
			'With icon button',
			'Section with help'
		],
		checks: {
			'Title': '.t-sechead > h3',
			'With action': '.t-sechead > .t-link',
			'With icon button': '.t-sechead > .t-iconbtn[aria-label]',
			'Section with help': '.t-section > h4 + .t-help'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Title"><div class="t-sechead"><h3>Productos</h3></div></State>
<State name="With action"><div class="t-sechead"><h3>Productos</h3><button type="button" class="t-link">Ver todos</button></div></State>
<State name="With icon button"><div class="t-sechead"><h3>Categorías</h3><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Agregar categoría"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></State>
<State name="Section with help"><section class="t-section"><h4>Entrega</h4><p class="t-help">Elige cómo recibirán tus clientes su pedido.</p></section></State>
