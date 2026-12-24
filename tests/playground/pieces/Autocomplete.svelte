<script lang="ts" module>
	export const piece = {
		title: 'Autocomplete',
		board: 'Autocomplete',
		states: ['Empty', 'With value', 'Optional, with help', 'With error', 'Disabled', 'List', 'List with a long name', 'List with no options'],
		checks: {
			'Empty': '.t-field > .t-label ~ .t-autocomplete .t-affix > .t-ico ~ input[role="combobox"][aria-expanded="false"]',
			'With value': '.t-affix--end > .t-fieldbtn[aria-label]:not(.is-out)',
			'Optional, with help': '.t-field:has(.t-label-opt):has(.t-help) input[role="combobox"]',
			'With error': '.t-field:has(.t-input.is-error) .t-help--error > .t-ico',
			'Disabled': '.t-affix > input[role="combobox"]:disabled',
			'List': '.t-autocomplete-list > [role="option"][aria-selected="true"] mark',
			'List with a long name': '.t-autocomplete-list > [role="option"]:nth-child(2)',
			'List with no options': '.t-menu > .t-autocomplete-none'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import { cities, texts } from '../manual/docs/autocomplete/cities';

	const field = { label: 'Ciudad', options: cities, ...texts };
	const found = ['José del Cabo', 'Juan Chamula', 'Luis Potosí', 'Miguel de Allende'];
</script>

<!-- The list is drawn as it opens over a page, as wide as its field -->
{#snippet list(names: string[])}
	<div class="t-autocomplete">
		<div class="t-menu">
			<div class="t-autocomplete-list" role="listbox" aria-label="Ciudad" tabindex="-1">
				{#each names as name, at (name)}<button type="button" role="option" tabindex="-1" aria-selected={at === 0}><span><mark>San</mark> {name}</span></button>{/each}
			</div>
		</div>
	</div>
{/snippet}

<State name="Empty"><Autocomplete {...field} placeholder="Busca una ciudad" /></State>
<State name="With value"><Autocomplete {...field} value="Comitán" /></State>
<State name="Optional, with help"><Autocomplete {...field} optional="opcional" help="La ciudad donde vives." /></State>
<State name="With error"><Autocomplete {...field} error="Elige la ciudad donde vives." submitted /></State>
<State name="Disabled"><Autocomplete {...field} value="Puebla" disabled /></State>
<State name="List">{@render list(found)}</State>
<State name="List with a long name">{@render list(['Juan Chamula', 'Miguel de Allende, junto a la carretera internacional'])}</State>
<State name="List with no options"><div class="t-autocomplete"><div class="t-menu"><p class="t-autocomplete-none">{texts.emptyLabel('xyz')}</p></div></div></State>
