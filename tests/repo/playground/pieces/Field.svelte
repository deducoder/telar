<script lang="ts" module>
	export const piece = {
		title: 'Field',
		board: '03 Inputs',
		states: [
			'Default',
			'Focus',
			'With value',
			'With error',
			'Disabled',
			'With prefix',
			'With icon',
			'With end button',
			'Text area',
			'With help',
			'With an action on its label'
		],
		checks: {
			'Default': '.t-field label.t-label + input.t-input:not(.is-focus):not(.is-error):not(:disabled)',
			'Focus': 'input.t-input.is-focus',
			'With value': 'input.t-input[value]',
			'With error': 'input.t-input.is-error[aria-invalid="true"] ~ .t-help.t-help--error',
			'Disabled': 'input.t-input:disabled',
			'With prefix': '.t-affix .pre + input.t-input',
			'With icon': '.t-affix > .t-ico + input.t-input',
			'With end button': '.t-affix--end input.t-input ~ button.t-fieldbtn[aria-label]',
			'Text area': 'textarea.t-input.t-area',
			'With help': '.t-help:not(.t-help--error)',
			'With an action on its label': '.t-field > .t-label-row > .t-label + .t-btn--text[aria-label]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Default"><div class="t-field"><label class="t-label" for="f-normal">Nombre</label><input id="f-normal" class="t-input" placeholder="Elemento uno" /></div></State>
<State name="Focus"><div class="t-field"><label class="t-label" for="f-focus">Nombre</label><input id="f-focus" class="t-input is-focus" placeholder="Elemento uno" /></div></State>
<State name="With value"><div class="t-field"><label class="t-label" for="f-value">Nombre</label><input id="f-value" class="t-input" value="Elemento uno" /></div></State>
<State name="With error"><div class="t-field"><label class="t-label" for="f-error">Monto</label><input id="f-error" class="t-input is-error" value="abc" aria-invalid="true" aria-describedby="f-error-help" /><p id="f-error-help" class="t-help t-help--error">Escribe un monto con números.</p></div></State>
<State name="Disabled"><div class="t-field"><label class="t-label" for="f-off">Nombre</label><input id="f-off" class="t-input" value="Elemento uno" disabled /></div></State>
<State name="With prefix"><div class="t-field"><label class="t-label" for="f-pre">Monto</label><div class="t-affix"><span class="pre">$</span><input id="f-pre" class="t-input" inputmode="decimal" placeholder="0.00" /></div></div></State>
<State name="With icon"><div class="t-field"><label class="t-label" for="f-ico">Buscar</label><div class="t-affix"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" /></svg><input id="f-ico" class="t-input" placeholder="Buscar" /></div></div></State>
<State name="With end button"><div class="t-field"><label class="t-label" for="f-end">Contraseña</label><div class="t-affix t-affix--end"><input id="f-end" class="t-input" type="password" value="secreto" /><button type="button" class="t-fieldbtn" aria-label="Mostrar contraseña">Ver</button></div></div></State>
<State name="Text area"><div class="t-field"><label class="t-label" for="f-area">Descripción</label><textarea id="f-area" class="t-input t-area" placeholder="Descripción breve"></textarea></div></State>
<State name="With help"><div class="t-field"><label class="t-label" for="f-help">Notas internas</label><input id="f-help" class="t-input" /><p class="t-help">Solo las ve tu equipo.</p></div></State>
<State name="With an action on its label"><div class="t-field" style="width:100%"><div class="t-label-row"><label class="t-label" for="f-action">Correo</label><button type="button" class="t-btn t-btn--text t-btn--small" aria-label="Quitar correo">Quitar</button></div><input id="f-action" class="t-input" type="email" value="hola@ejemplo.com" /></div></State>
