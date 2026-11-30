<script lang="ts" module>
	export const piece = {
		title: 'Code input',
		board: '03 Inputs',
		states: [
			'Empty',
			'Partial',
			'Complete',
			'With error'
		],
		checks: {
			'Empty': '.t-code-input > input + span:empty',
			'Partial': '.t-code-input > span:nth-of-type(2):not(:empty) ~ span:nth-of-type(3):empty',
			'Complete': '.t-code-input > span:nth-of-type(4):not(:empty)',
			'With error': '.t-code-input.is-error > input[aria-invalid="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CodeInput from '../../../../components/CodeInput/CodeInput.svelte';
</script>

<State name="Empty"><CodeInput length={4} label="Código de verificación" inputmode="numeric" /></State>
<State name="Partial"><CodeInput length={4} value="12" label="Código de verificación" inputmode="numeric" /></State>
<State name="Complete"><CodeInput length={4} value="1234" label="Código de verificación" inputmode="numeric" /></State>
<State name="With error"><CodeInput length={4} value="1234" error label="Código de verificación" inputmode="numeric" /></State>
