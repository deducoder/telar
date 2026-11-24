<script lang="ts" module>
	export const piece = {
		title: 'Field',
		board: '03 Fields',
		states: [
			'Normal',
			'Enfocado',
			'Con valor',
			'Con error',
			'Apagado',
			'Con prefijo',
			'Con ícono',
			'Con botón al final',
			'Área de texto',
			'Con ayuda'
		],
		checks: {
			'Normal': '.t-field label.t-label + input.t-input:not(.is-focus):not(.is-error):not(:disabled)',
			'Enfocado': 'input.t-input.is-focus',
			'Con valor': 'input.t-input[value]',
			'Con error': 'input.t-input.is-error[aria-invalid="true"] ~ .t-help.t-help--error',
			'Apagado': 'input.t-input:disabled',
			'Con prefijo': '.t-affix .pre + input.t-input',
			'Con ícono': '.t-affix > .t-ico + input.t-input',
			'Con botón al final': '.t-affix--end input.t-input ~ button.t-fieldbtn[aria-label]',
			'Área de texto': 'textarea.t-input.t-area',
			'Con ayuda': '.t-help:not(.t-help--error)'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Normal"><div class="t-field"><label class="t-label" for="f-normal">Nombre</label><input id="f-normal" class="t-input" placeholder="Café de olla" /></div></State>
<State name="Enfocado"><div class="t-field"><label class="t-label" for="f-focus">Nombre</label><input id="f-focus" class="t-input is-focus" placeholder="Café de olla" /></div></State>
<State name="Con valor"><div class="t-field"><label class="t-label" for="f-value">Nombre</label><input id="f-value" class="t-input" value="Café de olla" /></div></State>
<State name="Con error"><div class="t-field"><label class="t-label" for="f-error">Precio</label><input id="f-error" class="t-input is-error" value="abc" aria-invalid="true" aria-describedby="f-error-help" /><p id="f-error-help" class="t-help t-help--error">Escribe un precio con números.</p></div></State>
<State name="Apagado"><div class="t-field"><label class="t-label" for="f-off">Nombre</label><input id="f-off" class="t-input" value="Café de olla" disabled /></div></State>
<State name="Con prefijo"><div class="t-field"><label class="t-label" for="f-pre">Precio</label><div class="t-affix"><span class="pre">$</span><input id="f-pre" class="t-input" inputmode="decimal" placeholder="0.00" /></div></div></State>
<State name="Con ícono"><div class="t-field"><label class="t-label" for="f-ico">Buscar</label><div class="t-affix"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" /></svg><input id="f-ico" class="t-input" placeholder="Buscar producto" /></div></div></State>
<State name="Con botón al final"><div class="t-field"><label class="t-label" for="f-end">Contraseña</label><div class="t-affix t-affix--end"><input id="f-end" class="t-input" type="password" value="secreto" /><button type="button" class="t-fieldbtn" aria-label="Mostrar contraseña">Ver</button></div></div></State>
<State name="Área de texto"><div class="t-field"><label class="t-label" for="f-area">Descripción</label><textarea id="f-area" class="t-input t-area" placeholder="Qué lleva y cómo se sirve"></textarea></div></State>
<State name="Con ayuda"><div class="t-field"><label class="t-label" for="f-help">Notas internas</label><input id="f-help" class="t-input" /><p class="t-help">Solo las ve tu equipo.</p></div></State>
