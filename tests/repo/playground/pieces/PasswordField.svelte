<script lang="ts" module>
	export const piece = {
		title: 'Password field',
		board: '03 Fields',
		states: [
			'Oculta',
			'Vacía',
			'Con error',
			'Con mensaje de error'
		],
		checks: {
			'Oculta': '.t-affix--end input[type="password"] ~ button.t-fieldbtn[aria-pressed="false"][aria-label="Mostrar contraseña"]',
			'Vacía': 'input[type="password"]:placeholder-shown',
			'Con error': 'input[aria-invalid="true"]',
			'Con mensaje de error': '.t-help.t-help--error'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import PasswordField from '../../../../components/PasswordField.svelte';
</script>

<State name="Oculta"><div class="t-field"><label class="t-label" for="pw1">Contraseña</label><PasswordField id="pw1" value="secreto123" showLabel="Mostrar contraseña" hideLabel="Ocultar contraseña" error="Mínimo 8 caracteres" /></div></State>
<State name="Vacía"><div class="t-field"><label class="t-label" for="pw4">Contraseña</label><PasswordField id="pw4" placeholder="Tu contraseña" showLabel="Mostrar contraseña" hideLabel="Ocultar contraseña" error="Mínimo 8 caracteres" /></div></State>
<State name="Con error"><div class="t-field"><label class="t-label" for="pw3">Contraseña</label><PasswordField id="pw3" value="abc" submitted showLabel="Mostrar contraseña" hideLabel="Ocultar contraseña" error="Mínimo 8 caracteres" /></div></State>
<State name="Con mensaje de error"><div class="t-field"><label class="t-label" for="pw5">Contraseña</label><PasswordField id="pw5" value="abc" submitted showLabel="Mostrar contraseña" hideLabel="Ocultar contraseña" error="Mínimo 8 caracteres" /></div></State>
