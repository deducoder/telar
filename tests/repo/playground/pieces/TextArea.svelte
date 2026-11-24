<script lang="ts" module>
	export const piece = {
		title: 'Text area',
		board: '03 Fields',
		states: [
			'Empty',
			'With text',
			'Long text, grows',
			'Disabled'
		],
		checks: {
			'Empty': 'label.t-label + textarea.t-input.t-area:placeholder-shown',
			'With text': 'textarea.t-input.t-area:not(:placeholder-shown):not(:disabled)',
			'Long text, grows': 'textarea.t-area[style*="height"]',
			'Disabled': 'textarea.t-area:disabled'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import TextArea from '../../../../components/TextArea.svelte';
	const long = 'Café de olla con piloncillo y canela, servido en taza de barro. '.repeat(8);
</script>

<State name="Empty"><div class="t-field"><label class="t-label" for="ta1">Descripción</label><TextArea id="ta1" placeholder="Qué lleva y cómo se sirve" /></div></State>
<State name="With text"><div class="t-field"><label class="t-label" for="ta2">Descripción</label><TextArea id="ta2" value="Café de olla con piloncillo y canela, servido en taza de barro." /></div></State>
<State name="Long text, grows"><div class="t-field"><label class="t-label" for="ta3">Descripción</label><TextArea id="ta3" value={long} /></div></State>
<State name="Disabled"><div class="t-field"><label class="t-label" for="ta4">Descripción</label><TextArea id="ta4" value="Solo lectura" disabled /></div></State>
