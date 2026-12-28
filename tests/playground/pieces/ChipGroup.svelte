<script lang="ts" module>
	export const piece = {
		title: 'ChipGroup',
		board: 'Chip',
		states: [
			'Filters',
			'Removable',
			'Small',
			'One line',
			'One line small'
		],
		checks: {
			'Filters': '.t-chips>button.t-chip[aria-pressed="true"]',
			'Removable': '.t-chips>.t-chip--removable:nth-child(7)',
			'Small': '.t-chips>.t-chip--small',
			'One line': '.t-chips--scroll',
			'One line small': '.t-chips--scroll>.t-chip--small'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Chip from '../../../components/Chip/Chip.svelte';
	import ChipGroup from '../../../components/ChipGroup/ChipGroup.svelte';

	const MANY = ['Diseño', 'Papelería', 'Oferta', 'Nuevos', 'Con foto', 'Por encargo', 'Regalos'];
</script>

<State name="Filters"><div style="width:328px;margin-inline:16px"><ChipGroup label="Filtrar">{#each MANY as one (one)}<Chip label={one} pressed={one === 'Oferta'} />{/each}</ChipGroup></div></State>
<State name="Removable"><div style="width:328px;margin-inline:16px"><ChipGroup label="Etiquetas">{#each MANY as one (one)}<Chip label={one} removeLabel="Quitar {one}" onremove={() => {}} />{/each}</ChipGroup></div></State>
<State name="Small"><div style="width:328px;margin-inline:16px"><ChipGroup label="Etiquetas">{#each MANY as one (one)}<Chip label={one} removeLabel="Quitar {one}" onremove={() => {}} size="small" />{/each}</ChipGroup></div></State>
<State name="One line"><div style="width:328px;margin-inline:16px"><ChipGroup label="Filtrar" scroll>{#each MANY as one (one)}<Chip label={one} pressed={one === 'Oferta'} />{/each}</ChipGroup></div></State>
<State name="One line small"><div style="width:328px;margin-inline:16px"><ChipGroup label="Filtrar" scroll>{#each MANY as one (one)}<Chip label={one} pressed={one === 'Oferta'} size="small" />{/each}</ChipGroup></div></State>
