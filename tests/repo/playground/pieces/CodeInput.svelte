<script lang="ts" module>
	export const piece = {
		title: 'Code input',
		board: '03 Fields',
		states: [
			'Vacío',
			'A medias',
			'Completo',
			'Con error'
		],
		checks: {
			'Vacío': '.t-code-input > input + span:empty',
			'A medias': '.t-code-input > span:nth-of-type(2):not(:empty) ~ span:nth-of-type(3):empty',
			'Completo': '.t-code-input > span:nth-of-type(4):not(:empty)',
			'Con error': '.t-code-input.is-error > input[aria-invalid="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CodeInput from '../../../../components/CodeInput.svelte';
</script>

<State name="Vacío"><CodeInput length={4} label="Código de verificación" inputmode="numeric" /></State>
<State name="A medias"><CodeInput length={4} value="12" label="Código de verificación" inputmode="numeric" /></State>
<State name="Completo"><CodeInput length={4} value="1234" label="Código de verificación" inputmode="numeric" /></State>
<State name="Con error"><CodeInput length={4} value="1234" error label="Código de verificación" inputmode="numeric" /></State>
