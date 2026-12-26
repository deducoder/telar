<script lang="ts" module>
	export const piece = {
		title: 'TimePicker',
		board: 'TimePicker',
		states: [
			'Empty',
			'With value',
			'Optional, with help',
			'With error',
			'Disabled',
			'Columns',
			'Columns in 12 hours',
			'Columns at a limit',
			'Columns with few hours'
		],
		checks: {
			'Empty': '.t-field > .t-label ~ .t-time .t-affix > .t-ico + input[type="time"]',
			'With value': '.t-affix > input[type="time"]',
			'Optional, with help': '.t-field:has(.t-label-opt):has(.t-help) .t-affix--end > .t-fieldbtn[aria-label]:not(.is-out)',
			'With error': '.t-field:has(.t-input.is-error) .t-help--error > .t-ico',
			'Disabled': '.t-affix > input[type="time"]:disabled',
			'Columns': '.t-times-list[role="spinbutton"][aria-valuetext="10"]',
			'Columns in 12 hours': '.t-times-list[role="spinbutton"][aria-valuetext="5 pm"]',
			'Columns at a limit': '.t-times-rows > .is-off',
			'Columns with few hours': '.t-times-list[role="spinbutton"][aria-valuetext="09"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';
	import TimeColumns from '../../../components/TimeColumns/TimeColumns.svelte';

	// The columns are drawn as they open over a page, as wide as their field
	const columns = { step: 1, hourCycle: 24, hourLabel: 'Hora', minuteLabel: 'Minuto' } as const;
</script>

<State name="Empty"><TimePicker label="Hora de inicio" /></State>
<State name="With value"><TimePicker label="Hora de inicio" value="10:30" /></State>
<State name="Optional, with help"><TimePicker label="Hora de fin" optional="opcional" help="Vacía, no termina." value="21:00" /></State>
<State name="With error"><TimePicker label="Hora de inicio" error="Elige la hora en que empiezas." submitted /></State>
<State name="Disabled"><TimePicker label="Hora de inicio" value="10:30" disabled /></State>
<State name="Columns"><div class="t-times" style="width:176px"><TimeColumns {...columns} value="10:30" /></div></State>
<State name="Columns in 12 hours"><div class="t-times" style="width:176px"><TimeColumns {...columns} value="17:20" hourCycle={12} /></div></State>
<State name="Columns at a limit"><div class="t-times" style="width:176px"><TimeColumns {...columns} value="18:00" step={15} min="09:00" max="18:00" /></div></State>
<State name="Columns with few hours"><div class="t-times" style="width:176px"><TimeColumns {...columns} value="09:30" step={30} min="09:00" max="12:00" /></div></State>
