<script lang="ts" module>
	export const piece = {
		title: 'Text area',
		board: '03 Inputs',
		states: [
			'Empty',
			'With text',
			'Long text, grows',
			'Disabled',
			'Help and count',
			'With an error',
			'Checking',
			'With success'
		],
		checks: {
			'Empty': 'label.t-label + textarea.t-input.t-area:placeholder-shown',
			'With text': 'textarea.t-input.t-area:not(:placeholder-shown):not(:disabled)',
			'Long text, grows': 'textarea.t-area[style*="height"]',
			'Disabled': 'textarea.t-area:disabled',
			'Help and count': 'textarea.t-area + .t-field-foot > .t-help:last-child',
			'With an error': 'textarea.t-area.is-error[aria-invalid="true"] + .t-field-foot .t-help--error',
			'Checking': 'textarea.t-area + .t-field-foot .t-help--info .t-ico--running',
			'With success': 'textarea.t-area.is-ok + .t-field-foot .t-help--success'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import TextArea from '../../../components/TextArea/TextArea.svelte';
	const long = 'Detalle breve del elemento, con algo más de texto. '.repeat(8);
</script>

<State name="Empty"><TextArea label="Descripción" placeholder="Descripción breve" /></State>
<State name="With text"><TextArea label="Descripción" value="Detalle breve del elemento, con algo más de texto." /></State>
<State name="Long text, grows"><TextArea label="Descripción" value={long} /></State>
<State name="Disabled"><TextArea label="Descripción" value="Solo lectura" disabled /></State>
<State name="Help and count"><TextArea label="Notas" optional="opcional" help="Solo las ve tu equipo." maxlength={140} count={(written, max) => `${written} de ${max}`} value="Llegan a las ocho." /></State>
<State name="With an error"><TextArea label="Dirección" value="Centro" error="Escribe la calle y el número." submitted /></State>
<State name="Checking"><TextArea label="Dirección" value="Hidalgo 12, Centro" checking="Buscando la dirección…" /></State>
<State name="With success"><TextArea label="Dirección" value="Hidalgo 12, Centro" success="Sí llegamos a esa dirección." /></State>
