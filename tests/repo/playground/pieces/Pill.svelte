<script lang="ts" module>
	export const piece = {
		title: 'Pill',
		board: '02 Selection',
		states: ['Default', 'Active', 'Hover', 'Disabled'],
		checks: {
			'Default': 'button.t-pill[aria-pressed="false"]:not(.is-hover):not(:disabled)',
			'Active': 'button.t-pill[aria-pressed="true"]',
			'Hover': 'button.t-pill.is-hover',
			'Disabled': 'button.t-pill:disabled'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Default"><button type="button" class="t-pill" aria-pressed="false">Bebidas</button></State>
<State name="Active"><button type="button" class="t-pill" aria-pressed="true">Platillos</button></State>
<State name="Hover"><button type="button" class="t-pill is-hover" aria-pressed="false">Postres</button></State>
<State name="Disabled"><button type="button" class="t-pill" aria-pressed="false" disabled>Sin existencias</button></State>
