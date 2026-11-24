<script lang="ts" module>
	export const piece = {
		title: 'Switch',
		board: '02 Selection',
		states: ['Apagado', 'Encendido', 'Apagado con foco', 'Apagado con hover', 'Encendido con hover', 'Apagado deshabilitado', 'Encendido deshabilitado', 'En una fila']
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Apagado"><input type="checkbox" role="switch" class="t-switch" aria-label="Apagado" /></State>
<State name="Encendido"><input type="checkbox" role="switch" class="t-switch" aria-label="Encendido" checked /></State>
<State name="Apagado con foco"><input type="checkbox" role="switch" class="t-switch is-focus" aria-label="Apagado con foco" /></State>
<State name="Apagado con hover"><input type="checkbox" role="switch" class="t-switch is-hover" aria-label="Apagado con hover" /></State>
<State name="Encendido con hover"><input type="checkbox" role="switch" class="t-switch is-hover" aria-label="Encendido con hover" checked /></State>
<State name="Apagado deshabilitado"><input type="checkbox" role="switch" class="t-switch" aria-label="Apagado deshabilitado" disabled /></State>
<State name="Encendido deshabilitado"><input type="checkbox" role="switch" class="t-switch" aria-label="Encendido deshabilitado" checked disabled /></State>
<State name="En una fila">
	<div class="t-group">
		<label class="t-line">
			<span>Recibir solicitudes<small>Si las pausas, nadie puede enviar nuevas.</small></span>
			<input type="checkbox" role="switch" class="t-switch" checked />
		</label>
	</div>
</State>
