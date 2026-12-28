<script lang="ts" module>
	export const piece = {
		title: 'Tooltip',
		board: 'Tooltip',
		states: [
			'Closed',
			'On a text button'
		],
		checks: {
			'Closed': '.t-tipped > button.t-iconbtn[aria-label] + .t-tip[aria-hidden="true"]',
			'On a text button': '.t-tipped > button.t-btn + .t-tip[aria-hidden="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';
</script>

<State name="Closed"><Tooltip text="Copia la dirección de esta página"><IconButton label="Copiar enlace"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z" /></svg></IconButton></Tooltip></State>
<State name="On a text button"><Tooltip text="Se publica al instante"><Button variant="secondary">Publicar</Button></Tooltip></State>
