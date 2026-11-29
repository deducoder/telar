<script lang="ts" module>
	export const piece = {
		title: 'Password field',
		board: '03 Inputs',
		states: [
			'Hidden',
			'Empty',
			'With error',
			'With error message'
		],
		checks: {
			'Hidden': '.t-affix--end input[type="password"] ~ button.t-fieldbtn[aria-pressed="false"][aria-label="Mostrar contraseña"]',
			'Empty': 'input[type="password"]:placeholder-shown',
			'With error': 'input[aria-invalid="true"]',
			'With error message': '.t-help.t-help--error'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import PasswordField from '../../../../components/PasswordField/PasswordField.svelte';
</script>

<State name="Hidden"><div class="t-field"><label class="t-label" for="pw1">Contraseña</label><PasswordField id="pw1" value="secreto123" showLabel="Mostrar contraseña" hideLabel="Ocultar contraseña" error="Mínimo 8 caracteres" /></div></State>
<State name="Empty"><div class="t-field"><label class="t-label" for="pw4">Contraseña</label><PasswordField id="pw4" placeholder="Tu contraseña" showLabel="Mostrar contraseña" hideLabel="Ocultar contraseña" error="Mínimo 8 caracteres" /></div></State>
<State name="With error"><div class="t-field"><label class="t-label" for="pw3">Contraseña</label><PasswordField id="pw3" value="abc" submitted showLabel="Mostrar contraseña" hideLabel="Ocultar contraseña" error="Mínimo 8 caracteres" /></div></State>
<State name="With error message"><div class="t-field"><label class="t-label" for="pw5">Contraseña</label><PasswordField id="pw5" value="abc" submitted showLabel="Mostrar contraseña" hideLabel="Ocultar contraseña" error="Mínimo 8 caracteres" /></div></State>
