<script lang="ts" module>
	export const piece = {
		title: 'Check and radio',
		board: '02 Selection',
		states: [
			'Check default',
			'Check checked',
			'Check hover',
			'Check focus',
			'Check disabled',
			'Check checked disabled',
			'Radio default',
			'Radio checked',
			'Radio hover',
			'Radio focus',
			'Radio disabled',
			'Radio checked disabled'
		],
		checks: {
			'Check default': 'input.t-check:not(:checked):not(:disabled):not(.is-hover):not(.is-focus)',
			'Check checked': 'input.t-check:checked:not(:disabled)',
			'Check hover': 'input.t-check.is-hover',
			'Check focus': 'input.t-check.is-focus',
			'Check disabled': 'input.t-check:disabled:not(:checked)',
			'Check checked disabled': 'input.t-check:disabled:checked',
			'Radio default': 'input.t-radio:not(:checked):not(:disabled):not(.is-hover):not(.is-focus)',
			'Radio checked': 'input.t-radio:checked:not(:disabled)',
			'Radio hover': 'input.t-radio.is-hover',
			'Radio focus': 'input.t-radio.is-focus',
			'Radio disabled': 'input.t-radio:disabled:not(:checked)',
			'Radio checked disabled': 'input.t-radio:disabled:checked'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Check default"><input type="checkbox" class="t-check" aria-label="Check default" /></State>
<State name="Check checked"><input type="checkbox" class="t-check" aria-label="Check checked" checked /></State>
<State name="Check hover"><input type="checkbox" class="t-check is-hover" aria-label="Check hover" /></State>
<State name="Check focus"><input type="checkbox" class="t-check is-focus" aria-label="Check focus" /></State>
<State name="Check disabled"><input type="checkbox" class="t-check" aria-label="Check disabled" disabled /></State>
<State name="Check checked disabled"><input type="checkbox" class="t-check" aria-label="Check checked disabled" checked disabled /></State>
<State name="Radio default"><input type="radio" class="t-radio" aria-label="Radio default" /></State>
<State name="Radio checked"><input type="radio" class="t-radio" aria-label="Radio checked" checked /></State>
<State name="Radio hover"><input type="radio" class="t-radio is-hover" aria-label="Radio hover" /></State>
<State name="Radio focus"><input type="radio" class="t-radio is-focus" aria-label="Radio focus" /></State>
<State name="Radio disabled"><input type="radio" class="t-radio" aria-label="Radio disabled" disabled /></State>
<State name="Radio checked disabled"><input type="radio" class="t-radio" aria-label="Radio checked disabled" checked disabled /></State>
