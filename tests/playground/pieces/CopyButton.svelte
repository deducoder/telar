<script lang="ts" module>
	export const piece = {
		title: 'Copy button',
		board: 'Copy button',
		states: [
			'Default',
			'Small',
			'Icon only',
			'Copied',
			'Icon only copied',
			'Not copied'
		],
		checks: {
			'Default': 'button.t-btn.t-btn--tonal:not(.t-btn--small) > .t-swap + .t-swap--text',
			'Small': 'button.t-btn.t-btn--small > .t-swap + .t-swap--text',
			'Icon only': 'button.t-iconbtn.t-iconbtn--plain[aria-label] > .t-swap',
			'Copied': '.t-btn > .t-swap > svg:nth-child(2):not(.is-out)',
			'Icon only copied': '.t-iconbtn > .t-swap > svg:nth-child(2):not(.is-out)',
			'Not copied': '.t-btn > .t-swap > svg:nth-child(3):not(.is-out)'
		},
		opens: {
			'Copied': 'button',
			'Icon only copied': 'button',
			'Not copied': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CopyButton from '../../../components/CopyButton/CopyButton.svelte';
</script>

<State name="Default"><CopyButton value="hola@ejemplo.com" label="Copiar" /></State>
<State name="Small"><CopyButton small value="hola@ejemplo.com" label="Copiar" /></State>
<State name="Icon only"><CopyButton iconOnly value="hola@ejemplo.com" label="Copiar correo" /></State>
<State name="Copied"><CopyButton value="hola@ejemplo.com" label="Copiar" /></State>
<State name="Icon only copied"><CopyButton iconOnly value="hola@ejemplo.com" label="Copiar correo" /></State>
<!-- With nothing to copy it answers as when the browser did not let it -->
<State name="Not copied"><CopyButton value="" label="Copiar" /></State>
