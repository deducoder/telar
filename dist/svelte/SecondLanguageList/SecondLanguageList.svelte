<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';

	interface Props {
		/** The rows of the main list: their order, how many there are and their name. */
		source: { id: string; name: string }[];
		/** What is written for each row, by its id: it stays with its row when the row moves. A row that leaves the main list is
		 * no longer drawn, and its text stays here for the product to keep or drop. */
		values: Record<string, string>;
		/** The label of every field, e.g. «Nombre en inglés». */
		label: string;
		/** The name each field is sent with in its form, also without JavaScript: once per row, in the order of the main list. */
		name?: string;
		/** An error of the product on a row, by its id: its field turns red and the text goes in a line under it. */
		errors?: Record<string, string>;
		/** The line under a row with an error, from its position (1 is the first) and the text of its error, like «Fila 2: falta el
		 * nombre». Without it the line is the text alone. */
		errorLine?: (position: number, text: string) => string;
		/** The help under the list. */
		help?: string;
	}

	let { source, values = $bindable(), label, name, errors = {}, errorLine, help }: Props = $props();

	deprecated({ component: 'SecondLanguageList', name: 'SecondLanguageList', replacement: 'Field', removedIn: '0.16.0' });

	const uid = $props.id();
	const ERROR =
		'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';

	function write(id: string, text: string) {
		values = { ...values, [id]: text };
	}
</script>

<div class="t-rep t-rep--follow">
	{#each source as row, position (row.id)}
		{@const error = errors[row.id]}
		<div class="t-rep-row">
			<input
				class="t-input"
				class:is-error={!!error}
				{name}
				aria-label={label}
				placeholder={row.name}
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={error ? `${uid}-${row.id}-error` : undefined}
				value={values[row.id] ?? ''}
				oninput={(event) => write(row.id, event.currentTarget.value)}
			/>
		</div>
		{#if error}
			<span class="t-help t-help--error" id="{uid}-{row.id}-error">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ERROR} /></svg>{errorLine ? errorLine(position + 1, error) : error}
			</span>
		{/if}
	{/each}
</div>
{#if help}<span class="t-help">{help}</span>{/if}
