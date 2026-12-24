<script lang="ts" module>
	export const piece = {
		title: 'Choice',
		board: '02 Selection',
		states: [
			'One, none chosen',
			'One, chosen',
			'Several, some chosen'
		],
		checks: {
			'One, none chosen': '.t-field > .t-label + .t-group[role="radiogroup"]:not(:has(:checked)) > .t-line > .t-radio',
			'One, chosen': '.t-group[role="radiogroup"]:has(> .t-line > .t-radio:checked):has(> .t-line.is-off small) + .t-field-foot > [role="status"] > .t-help',
			'Several, some chosen': '.t-group[role="group"]:has(> .t-line.is-off) > .t-line > .t-check:checked'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Choice from '../../../components/Choice/Choice.svelte';

	const few = [{ value: 'a', label: 'Elemento uno' }, { value: 'b', label: 'Elemento dos', detail: 'Detalle breve' }, { value: 'c', label: 'Elemento tres', detail: 'No disponible por ahora', disabled: true }];
</script>

<State name="One, none chosen"><Choice label="Vista" options={few} /></State>
<State name="One, chosen"><Choice label="Vista" options={few} value="b" help="Puedes cambiarla después." /></State>
<State name="Several, some chosen"><Choice label="Vistas" options={few} multiple value={['a']} help="Elige las que quieras." /></State>
