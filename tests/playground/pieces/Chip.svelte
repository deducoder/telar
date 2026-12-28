<script lang="ts" module>
	export const piece = {
		title: 'Chip',
		board: 'Chip',
		states: [
			'Default',
			'Symbol',
			'Person',
			'Small',
			'Removable',
			'Removable small',
			'Hover',
			'Pressed',
			'Focus',
			'Disabled',
			'Long text',
			'In a row'
		],
		checks: {
			'Default': 'button.t-chip[aria-pressed="false"]',
			'Symbol': '.t-chip[aria-pressed="true"]>.t-chip-start>.t-chip-mark',
			'Person': '.t-chip>.t-chip-start>.t-avatar',
			'Small': 'button.t-chip--small',
			'Removable': '.t-chip--removable>.t-chip-x[aria-label="Quitar Diseño"]',
			'Removable small': '.t-chip--removable.t-chip--small',
			'Hover': 'button.t-chip.is-hover',
			'Pressed': 'button.t-chip.is-active',
			'Focus': '.t-chip-x.is-focus',
			'Disabled': '.t-chip--removable.is-off>.t-chip-x:disabled',
			'Long text': '.t-chip-label',
			'In a row': '.t-row>.t-chip--removable'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Avatar from '../../../components/Avatar/Avatar.svelte';
	import Chip from '../../../components/Chip/Chip.svelte';

	/** What is touched of each one, held in a state of the pointer or the keyboard. */
	const held = (name: string) => (line: HTMLElement) => {
		for (const one of line.querySelectorAll('button')) one.classList.add(name);
	};
</script>

<State name="Default"><div class="line"><Chip label="Activos" /><Chip label="Activos" pressed /><Chip label="Activos" count={12} /><Chip label="Activos" count={12} pressed /></div></State>
<State name="Symbol"><div class="line"><Chip label="Cerca">{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>{/snippet}</Chip><Chip label="Cerca" pressed>{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>{/snippet}</Chip></div></State>
<State name="Person"><div class="line"><Chip label="Ana Ruiz">{#snippet start()}<Avatar name="Ana Ruiz" decorative />{/snippet}</Chip><Chip label="Ana Ruiz" pressed>{#snippet start()}<Avatar name="Ana Ruiz" decorative />{/snippet}</Chip></div></State>
<State name="Small"><div class="line"><Chip label="Activos" size="small" /><Chip label="Activos" size="small" count={12} pressed /><Chip label="Cerca" size="small">{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>{/snippet}</Chip><Chip label="Cerca" size="small" pressed>{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>{/snippet}</Chip></div></State>
<State name="Removable"><div class="line"><Chip label="Diseño" removeLabel="Quitar Diseño" onremove={() => {}} /><Chip label="Centro" removeLabel="Quitar Centro" onremove={() => {}}>{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>{/snippet}</Chip><Chip label="Ana Ruiz" removeLabel="Quitar Ana Ruiz" onremove={() => {}}>{#snippet start()}<Avatar name="Ana Ruiz" decorative />{/snippet}</Chip></div></State>
<State name="Removable small"><div class="line"><Chip label="Diseño" removeLabel="Quitar Diseño" onremove={() => {}} size="small" /><Chip label="Centro" removeLabel="Quitar Centro" onremove={() => {}} size="small">{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>{/snippet}</Chip><Chip label="Ana Ruiz" removeLabel="Quitar Ana Ruiz" onremove={() => {}} size="small">{#snippet start()}<Avatar name="Ana Ruiz" decorative />{/snippet}</Chip></div></State>
<State name="Hover"><div class="line" {@attach held('is-hover')}><Chip label="Activos" /><Chip label="Activos" pressed /><Chip label="Diseño" removeLabel="Quitar Diseño" onremove={() => {}} /></div></State>
<State name="Pressed"><div class="line" {@attach held('is-active')}><Chip label="Activos" /><Chip label="Activos" pressed /><Chip label="Diseño" removeLabel="Quitar Diseño" onremove={() => {}} /></div></State>
<State name="Focus"><div class="line" {@attach held('is-focus')}><Chip label="Activos" /><Chip label="Activos" pressed /><Chip label="Diseño" removeLabel="Quitar Diseño" onremove={() => {}} /></div></State>
<State name="Disabled"><div class="line"><Chip label="Activos" disabled /><Chip label="Activos" pressed disabled /><Chip label="Diseño" removeLabel="Quitar Diseño" onremove={() => {}} disabled /></div></State>
<State name="Long text"><div style="display:grid;grid-template-columns:minmax(0,1fr);gap:8px;width:200px"><Chip label="Un texto largo que no cabe en su lugar" count={12} pressed /><Chip label="Un texto largo que no cabe en su lugar" removeLabel="Quitar Un texto largo que no cabe en su lugar" onremove={() => {}} /></div></State>
<State name="In a row"><div class="t-row"><span>Elemento uno<small>Detalle breve</small></span><Chip label="Diseño" removeLabel="Quitar Diseño" onremove={() => {}} size="small" /></div></State>

<style>
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}
</style>
