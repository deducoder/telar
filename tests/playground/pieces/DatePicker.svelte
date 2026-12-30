<script lang="ts" module>
	export const piece = {
		title: 'DatePicker',
		board: 'DatePicker',
		states: [
			'Empty',
			'With value',
			'Optional, with help',
			'With error',
			'Disabled',
			'Days',
			'Days with limits',
			'Years',
			'Months',
			'Months at 320'
		],
		checks: {
			'Empty': '.t-field > .t-label ~ div .t-affix > .t-ico + input[type="date"]',
			'With value': '.t-affix > input[type="date"]',
			'Optional, with help': '.t-field:has(.t-label-opt):has(.t-help) .t-affix--end > .t-fieldbtn[aria-label]:not(.is-out)',
			'With error': '.t-field:has(.t-input.is-error) .t-help--error > .t-ico',
			'Disabled': '.t-affix > input[type="date"]:disabled',
			'Days': '.t-cal-days [aria-selected="true"] > button.is-on',
			'Days with limits': '.t-cal-days button[aria-disabled="true"]',
			'Years': '.t-cal-choices:not(.t-cal-choices--months) button.is-on',
			'Months': '.t-cal-choices--months button.is-on',
			'Months at 320': '.t-cal-choices--months button.is-on'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Calendar from '../../../components/Calendar/Calendar.svelte';

	// The calendar is drawn as it opens over a page. Its day is far in the past, so today, which changes, is never in sight
	const calendar = { value: '1994-05-14', locale: 'es-MX', yearsLabel: 'Elegir año', prevLabel: () => 'Anterior', nextLabel: () => 'Siguiente' };

	/**
	 * Presses one after another what takes the calendar to what the state shows, without its movement. It waits for the page to
	 * have mounted: a press flushes the calendar, and a flush in the middle of the mounting leaves the fields of the page half drawn.
	 */
	const through = (...steps: string[]) => (node: HTMLElement) => {
		queueMicrotask(() => {
			const body = node.querySelector<HTMLElement>('.t-cal-body')!;
			Object.defineProperty(body, 'animate', { value: undefined, configurable: true });
			for (const step of steps) [...node.querySelectorAll('button')].find((one) => one.textContent!.trim() === step)!.click();
			Reflect.deleteProperty(body, 'animate');
		});
	};
</script>

<State name="Empty"><DatePicker label="Primer día" /></State>
<State name="With value"><DatePicker label="Primer día" value="2026-12-22" /></State>
<State name="Optional, with help"><DatePicker label="Último día" optional="opcional" help="Vacío, no termina." value="2026-12-22" /></State>
<State name="With error"><DatePicker label="Primer día" error="Elige el día en que empiezas." submitted /></State>
<State name="Disabled"><DatePicker label="Primer día" value="2026-12-22" disabled /></State>
<State name="Days"><div class="t-cal"><Calendar {...calendar} /></div></State>
<State name="Days with limits"><div class="t-cal"><Calendar {...calendar} min="1994-05-10" max="1994-05-20" /></div></State>
<State name="Years"><div class="t-cal" {@attach through('Mayo 1994')}><Calendar {...calendar} /></div></State>
<State name="Months"><div class="t-cal" {@attach through('Mayo 1994', '1994')}><Calendar {...calendar} /></div></State>
<!-- As wide as the window of a phone of 320 leaves it -->
<State name="Months at 320"><div class="t-cal" style="width:288px" {@attach through('Mayo 1994', '1994')}><Calendar {...calendar} /></div></State>
