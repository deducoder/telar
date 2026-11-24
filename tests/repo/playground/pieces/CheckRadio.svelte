<script lang="ts" module>
	export const piece = {
		title: 'Check y radio',
		board: '02 Selection',
		states: [
			'Check normal',
			'Check marcado',
			'Check con hover',
			'Check con foco',
			'Check deshabilitado',
			'Check marcado deshabilitado',
			'Radio normal',
			'Radio marcado',
			'Radio con hover',
			'Radio con foco',
			'Radio deshabilitado',
			'Radio marcado deshabilitado'
		],
		checks: {
			'Check normal': 'input.t-check:not(:checked):not(:disabled):not(.is-hover):not(.is-focus)',
			'Check marcado': 'input.t-check:checked:not(:disabled)',
			'Check con hover': 'input.t-check.is-hover',
			'Check con foco': 'input.t-check.is-focus',
			'Check deshabilitado': 'input.t-check:disabled:not(:checked)',
			'Check marcado deshabilitado': 'input.t-check:disabled:checked',
			'Radio normal': 'input.t-radio:not(:checked):not(:disabled):not(.is-hover):not(.is-focus)',
			'Radio marcado': 'input.t-radio:checked:not(:disabled)',
			'Radio con hover': 'input.t-radio.is-hover',
			'Radio con foco': 'input.t-radio.is-focus',
			'Radio deshabilitado': 'input.t-radio:disabled:not(:checked)',
			'Radio marcado deshabilitado': 'input.t-radio:disabled:checked'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Check normal"><input type="checkbox" class="t-check" aria-label="Check normal" /></State>
<State name="Check marcado"><input type="checkbox" class="t-check" aria-label="Check marcado" checked /></State>
<State name="Check con hover"><input type="checkbox" class="t-check is-hover" aria-label="Check con hover" /></State>
<State name="Check con foco"><input type="checkbox" class="t-check is-focus" aria-label="Check con foco" /></State>
<State name="Check deshabilitado"><input type="checkbox" class="t-check" aria-label="Check deshabilitado" disabled /></State>
<State name="Check marcado deshabilitado"><input type="checkbox" class="t-check" aria-label="Check marcado deshabilitado" checked disabled /></State>
<State name="Radio normal"><input type="radio" class="t-radio" aria-label="Radio normal" /></State>
<State name="Radio marcado"><input type="radio" class="t-radio" aria-label="Radio marcado" checked /></State>
<State name="Radio con hover"><input type="radio" class="t-radio is-hover" aria-label="Radio con hover" /></State>
<State name="Radio con foco"><input type="radio" class="t-radio is-focus" aria-label="Radio con foco" /></State>
<State name="Radio deshabilitado"><input type="radio" class="t-radio" aria-label="Radio deshabilitado" disabled /></State>
<State name="Radio marcado deshabilitado"><input type="radio" class="t-radio" aria-label="Radio marcado deshabilitado" checked disabled /></State>
