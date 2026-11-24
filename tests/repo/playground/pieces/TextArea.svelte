<script lang="ts" module>
	export const piece = {
		title: 'Text area',
		board: '03 Fields',
		states: [
			'Vacía',
			'Con texto',
			'Texto largo, crece solo',
			'Apagada'
		],
		checks: {
			'Vacía': 'label.t-label + textarea.t-input.t-area:placeholder-shown',
			'Con texto': 'textarea.t-input.t-area:not(:placeholder-shown):not(:disabled)',
			'Texto largo, crece solo': 'textarea.t-area[style*="height"]',
			'Apagada': 'textarea.t-area:disabled'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import TextArea from '../../../../components/TextArea.svelte';
	const long = 'Café de olla con piloncillo y canela, servido en taza de barro. '.repeat(8);
</script>

<State name="Vacía"><div class="t-field"><label class="t-label" for="ta1">Descripción</label><TextArea id="ta1" placeholder="Qué lleva y cómo se sirve" /></div></State>
<State name="Con texto"><div class="t-field"><label class="t-label" for="ta2">Descripción</label><TextArea id="ta2" value="Café de olla con piloncillo y canela, servido en taza de barro." /></div></State>
<State name="Texto largo, crece solo"><div class="t-field"><label class="t-label" for="ta3">Descripción</label><TextArea id="ta3" value={long} /></div></State>
<State name="Apagada"><div class="t-field"><label class="t-label" for="ta4">Descripción</label><TextArea id="ta4" value="Solo lectura" disabled /></div></State>
