<script lang="ts" module>
	export const piece = {
		title: 'One choice',
		board: '02 Selection',
		states: [
			'Few, none chosen',
			'Few, one chosen',
			'Many, none chosen',
			'Many, one chosen'
		],
		checks: {
			'Few, none chosen': '.t-group[role="radiogroup"]:has(> .t-line > .t-radio:not(:checked)):has(> .t-line.is-off > .t-radio:disabled):has(> .t-line.is-off > span > small)',
			'Few, one chosen': '.t-group[role="radiogroup"] > .t-line > .t-radio:checked',
			'Many, none chosen': '.t-group button.t-dl-row[aria-haspopup="dialog"] > span',
			'Many, one chosen': '.t-group button.t-dl-row[aria-haspopup="dialog"] > span'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import OneChoice from '../../../../components/OneChoice/OneChoice.svelte';

	const few = [{ value: 'a', label: 'Elemento uno' }, { value: 'b', label: 'Elemento dos' }, { value: 'c', label: 'Elemento tres', detail: '4 elementos' }, { value: 'd', label: 'Elemento cuatro', disabled: true, detail: 'No disponible' }];
	const many = ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'].map((name, i) => ({ value: String(i), label: `Elemento ${name}` }));
</script>

<State name="Few, none chosen"><OneChoice options={few} value={undefined} label="Frecuencia" placeholder="Elige una" doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Few, one chosen"><OneChoice options={few} value="b" label="Frecuencia" placeholder="Elige una" doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Many, none chosen"><OneChoice options={many} value={undefined} label="Categoría" placeholder="Elige una" doneLabel="Listo" closeLabel="Cerrar" /></State>
<State name="Many, one chosen"><OneChoice options={many} value="2" label="Categoría" placeholder="Elige una" doneLabel="Listo" closeLabel="Cerrar" /></State>
