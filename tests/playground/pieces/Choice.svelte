<script lang="ts" module>
	export const piece = {
		title: 'Choice',
		board: '02 Selection',
		states: [
			'One, none chosen',
			'One, chosen',
			'Several, some chosen',
			'Every one, some chosen',
			'Every one, all chosen',
			'Every one, none can change',
			'With error'
		],
		checks: {
			'One, none chosen': '.t-field > .t-label + .t-group[role="radiogroup"]:not(:has(:checked)) > .t-line > .t-radio',
			'One, chosen': '.t-group[role="radiogroup"]:has(> .t-line > .t-radio:checked):has(> .t-line.is-off small) + .t-field-foot > [role="status"] > .t-help',
			'Several, some chosen': '.t-group[role="group"]:has(> .t-line.is-off) > .t-line > .t-check:checked',
			'Every one, some chosen': '.t-group > .t-line:first-child > .t-check:indeterminate',
			'Every one, all chosen': '.t-group:not(:has(:not(.is-off) > .t-check:not(:checked))) > .t-line:first-child > .t-check:checked',
			'Every one, none can change': '.t-group > .t-line.is-off:first-child > .t-check:indeterminate:disabled',
			'With error': '.t-group.is-error[aria-invalid="true"] + .t-field-foot .t-help--error > .t-ico'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Choice from '../../../components/Choice/Choice.svelte';

	const three = ['uno', 'dos', 'tres'].map((name) => ({ value: name, label: `Elemento ${name}` }));
	const few = [{ value: 'a', label: 'Elemento uno' }, { value: 'b', label: 'Elemento dos', detail: 'Detalle breve' }, { value: 'c', label: 'Elemento tres', detail: 'No disponible por ahora', disabled: true }];
</script>

<State name="One, none chosen"><Choice label="Vista" options={few} /></State>
<State name="One, chosen"><Choice label="Vista" options={few} value="b" help="Puedes cambiarla después." /></State>
<State name="Several, some chosen"><Choice label="Vistas" options={few} multiple value={['a']} help="Elige las que quieras." /></State>
<State name="Every one, some chosen"><Choice label="Vistas" options={three} multiple all="Todos" value={['uno', 'dos']} /></State>
<State name="Every one, all chosen"><Choice label="Vistas" options={three} multiple all="Todos" value={['uno', 'dos', 'tres']} /></State>
<State name="Every one, none can change"><Choice label="Vistas" options={three.map((option) => ({ ...option, disabled: true }))} multiple all="Todos" value={['uno']} /></State>
<State name="With error"><Choice label="Vista" options={three} error="Elige una vista." submitted /></State>
