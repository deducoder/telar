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
		]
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
