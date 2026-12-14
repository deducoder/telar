<script lang="ts" module>
	export const piece = {
		title: 'Text area',
		board: '03 Inputs',
		states: [
			'Empty',
			'With text',
			'Long text, grows',
			'Disabled',
			'With an error'
		],
		checks: {
			'Empty': 'label.t-label + textarea.t-input.t-area:placeholder-shown',
			'With text': 'textarea.t-input.t-area:not(:placeholder-shown):not(:disabled)',
			'Long text, grows': 'textarea.t-area[style*="height"]',
			'Disabled': 'textarea.t-area:disabled',
			'With an error': 'textarea.t-area.is-error[aria-invalid="true"] + .t-help.t-help--error'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import TextArea from '../../../../components/TextArea/TextArea.svelte';
	const long = 'Detalle breve del elemento, con algo más de texto. '.repeat(8);
</script>

<State name="Empty"><div class="t-field"><label class="t-label" for="ta1">Descripción</label><TextArea id="ta1" placeholder="Descripción breve" /></div></State>
<State name="With text"><div class="t-field"><label class="t-label" for="ta2">Descripción</label><TextArea id="ta2" value="Detalle breve del elemento, con algo más de texto." /></div></State>
<State name="Long text, grows"><div class="t-field"><label class="t-label" for="ta3">Descripción</label><TextArea id="ta3" value={long} /></div></State>
<State name="Disabled"><div class="t-field"><label class="t-label" for="ta4">Descripción</label><TextArea id="ta4" value="Solo lectura" disabled /></div></State>
<State name="With an error"><div class="t-field"><label class="t-label" for="ta5">Dirección</label><TextArea id="ta5" value="Centro" invalid="Escribe la calle y el número." /></div></State>
