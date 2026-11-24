<script lang="ts" module>
	export const piece = {
		title: 'Choice row',
		board: '02 Selection',
		states: ['Default', 'Selected', 'Hover', 'Disabled', 'With price'],
		checks: {
			'Default': 'label.t-choice:not(.is-hover):not(.is-off):not(:has(input:checked))',
			'Selected': 'label.t-choice:has(input:checked)',
			'Hover': 'label.t-choice.is-hover',
			'Disabled': 'label.t-choice.is-off:has(input:disabled)',
			'With price': 'label.t-choice .x'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Default">
	<label class="t-choice"><input class="t-radio" type="radio" name="choice-normal" /><span>Bebidas</span></label>
</State>
<State name="Selected">
	<label class="t-choice"><input class="t-radio" type="radio" name="choice-selected" checked /><span>Platillos</span></label>
</State>
<State name="Hover">
	<label class="t-choice is-hover"><input class="t-radio" type="radio" name="choice-hover" /><span>Postres</span></label>
</State>
<State name="Disabled">
	<label class="t-choice is-off"><input class="t-radio" type="radio" name="choice-off" disabled /><span>Entrega a domicilio</span></label>
</State>
<State name="With price">
	<label class="t-choice"><input class="t-check" type="checkbox" /><span>Salsa extra</span><span class="x">+$10</span></label>
</State>
