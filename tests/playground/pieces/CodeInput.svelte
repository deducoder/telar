<script lang="ts" module>
	export const piece = {
		title: 'Code input',
		board: '03 Inputs',
		states: [
			'Empty',
			'Partial',
			'Complete',
			'With error',
			'Checking',
			'With success',
			'With error, said by the product'
		],
		checks: {
			'Empty': '.t-code-input > input + span:empty',
			'Partial': '.t-code-input > span:nth-of-type(2):not(:empty) ~ span:nth-of-type(3):empty',
			'Complete': '.t-code-input > span:nth-of-type(4):not(:empty)',
			'With error': '.t-code-input.is-error:has(> input[aria-invalid="true"]) + .t-field-foot .t-help--error',
			'Checking': '.t-code-input + .t-field-foot .t-help--info .t-ico--running',
			'With success': '.t-code-input.is-ok + .t-field-foot .t-help--success',
			'With error, said by the product': '.t-code-input.is-error:has(> input[aria-invalid="true"]) + .t-field-foot:not(:has(.t-help))'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CodeInput from '../../../components/CodeInput/CodeInput.svelte';
</script>

<State name="Empty"><CodeInput length={4} help="Son los 4 números de tu mensaje." label="Código de verificación" inputmode="numeric" /></State>
<State name="Partial"><CodeInput length={4} value="12" label="Código de verificación" inputmode="numeric" /></State>
<State name="Complete"><CodeInput length={4} value="1234" label="Código de verificación" inputmode="numeric" /></State>
<State name="With error"><CodeInput length={4} value="1234" error="Ese código no es. Revisa tu mensaje." label="Código de verificación" inputmode="numeric" /></State>
<State name="Checking"><CodeInput length={4} value="1234" checking="Revisando el código…" label="Código de verificación" inputmode="numeric" /></State>
<State name="With success"><CodeInput length={4} value="1234" success="Listo, tu teléfono quedó confirmado." label="Código de verificación" inputmode="numeric" /></State>
<State name="With error, said by the product"><CodeInput length={4} value="1234" error label="Código de verificación" inputmode="numeric" /></State>
