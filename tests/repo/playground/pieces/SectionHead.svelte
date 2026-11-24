<script lang="ts" module>
	export const piece = {
		title: 'Section head',
		board: '04 Lists',
		states: [
			'Título',
			'Con acción',
			'Con botón de ícono',
			'Sección con ayuda'
		],
		checks: {
			'Título': '.t-sechead > h3',
			'Con acción': '.t-sechead > .t-link',
			'Con botón de ícono': '.t-sechead > .t-iconbtn[aria-label]',
			'Sección con ayuda': '.t-section > h4 + .t-help'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Título"><div class="t-sechead"><h3>Productos</h3></div></State>
<State name="Con acción"><div class="t-sechead"><h3>Productos</h3><button type="button" class="t-link">Ver todos</button></div></State>
<State name="Con botón de ícono"><div class="t-sechead"><h3>Categorías</h3><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Agregar categoría"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></State>
<State name="Sección con ayuda"><section class="t-section"><h4>Entrega</h4><p class="t-help">Elige cómo recibirán tus clientes su pedido.</p></section></State>
