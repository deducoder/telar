<script lang="ts" module>
	export const piece = {
		title: 'Link',
		board: '01 Buttons',
		states: [
			'Normal',
			'Con hover',
			'Con foco',
			'Presionado',
			'Con ícono',
			'Dentro de un texto'
		],
		checks: {
			'Normal': 'button.t-link:not(.is-hover):not(.is-focus):not(:disabled)',
			'Con hover': 'button.t-link.is-hover',
			'Con foco': 'button.t-link.is-focus',
			'Presionado': 'button.t-link.is-active',
			'Con ícono': 'button.t-link .t-ico',
			'Dentro de un texto': 'a.t-link.t-link--inline'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Normal"><button type="button" class="t-link">Ver mis pedidos</button></State>
<State name="Con hover"><button type="button" class="t-link is-hover">Ver mis pedidos</button></State>
<State name="Con foco"><button type="button" class="t-link is-focus">Ver mis pedidos</button></State>
<State name="Presionado"><button type="button" class="t-link is-active">Ver mis pedidos</button></State>
<State name="Con ícono"><button type="button" class="t-link"><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280H280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h160v80H280q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h320v80H320Zm200 160v-80h160q50 0 85-35t35-85q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H520Z" /></svg>Copiar enlace</button></State>
<State name="Dentro de un texto"><p style="margin:0;font:400 16px/24px var(--font-text);color:var(--text)">Al continuar aceptas los <a class="t-link t-link--inline" href="#terminos">términos del servicio</a> de la tienda.</p></State>
