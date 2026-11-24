<script lang="ts" module>
	export const piece = {
		title: 'Tooltip',
		board: '01 Buttons',
		states: [
			'Cerrado',
			'Sobre un botón con texto'
		],
		checks: {
			'Cerrado': '.t-tipwrap > button.t-iconbtn[aria-label] + .t-tip[aria-hidden="true"]',
			'Sobre un botón con texto': '.t-tipwrap > button.t-btn + .t-tip[aria-hidden="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Tooltip from '../../../../components/Tooltip.svelte';
</script>

<State name="Cerrado"><Tooltip label="Copiar enlace de la tienda" buttonClass="t-iconbtn"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z" /></svg></Tooltip></State>
<State name="Sobre un botón con texto"><Tooltip label="Se publica en tu tienda al instante" buttonClass="t-btn t-btn--secondary">Publicar</Tooltip></State>
