<script lang="ts" module>
	export const piece = {
		title: 'Switch',
		board: '02 Selection',
		states: ['Off', 'On', 'Off focus', 'Off hover', 'On hover', 'Off disabled', 'On disabled', 'In a row', 'In a group', 'With error', 'With error, no second line'],
		checks: {
			'Off': 'input.t-switch:not(:checked):not(:disabled)',
			'On': 'input.t-switch:checked:not(:disabled)',
			'Off focus': 'input.t-switch.is-focus',
			'Off hover': 'input.t-switch.is-hover:not(:checked)',
			'On hover': 'input.t-switch.is-hover:checked',
			'Off disabled': 'input.t-switch:disabled:not(:checked)',
			'On disabled': 'input.t-switch:disabled:checked',
			'In a row': 'label.t-line input.t-switch',
			'In a group': '.t-group > .t-line:has(small) + .t-line + .t-line.is-off:has(small) > .t-switch:disabled',
			'With error': '.t-line:has(> [aria-invalid="true"]) small + .t-line-error.is-on .t-ico',
			'With error, no second line': '.t-line:has(> [aria-invalid="true"]):not(:has(small)) .t-line-error.is-on .t-ico'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';
</script>

<State name="Off"><input type="checkbox" role="switch" class="t-switch" aria-label="Off" /></State>
<State name="On"><input type="checkbox" role="switch" class="t-switch" aria-label="On" checked /></State>
<State name="Off focus"><input type="checkbox" role="switch" class="t-switch is-focus" aria-label="Off focus" /></State>
<State name="Off hover"><input type="checkbox" role="switch" class="t-switch is-hover" aria-label="Off hover" /></State>
<State name="On hover"><input type="checkbox" role="switch" class="t-switch is-hover" aria-label="On hover" checked /></State>
<State name="Off disabled"><input type="checkbox" role="switch" class="t-switch" aria-label="Off disabled" disabled /></State>
<State name="On disabled"><input type="checkbox" role="switch" class="t-switch" aria-label="On disabled" checked disabled /></State>
<State name="In a row">
	<div class="t-group">
		<label class="t-line">
			<span>Recibir solicitudes<small>Si las pausas, nadie puede enviar nuevas.</small></span>
			<input type="checkbox" role="switch" class="t-switch" checked />
		</label>
	</div>
</State>
<State name="In a group">
	<div class="t-group">
		<Switch label="Recibir avisos" detail="Por correo, una vez al día." checked />
		<Switch label="Perfil visible" />
		<Switch label="Cobrar en línea" detail="Primero agrega una cuenta." disabled />
	</div>
</State>
<State name="With error">
	<div class="t-group"><Switch label="Recibir avisos" detail="Por correo, una vez al día." error="No se guardó. Prueba otra vez." /></div>
</State>
<State name="With error, no second line">
	<div class="t-group"><Switch label="Perfil visible" error="No se guardó. Prueba otra vez." /></div>
</State>
