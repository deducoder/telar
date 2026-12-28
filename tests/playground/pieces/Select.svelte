<script lang="ts" module>
	export const piece = {
		title: 'Select',
		board: 'Select',
		states: ['Empty', 'With value', 'With icon', 'Optional, with help', 'With error', 'Checking', 'Success', 'Disabled', 'No options', 'Hover', 'Pressed', 'Focus', 'Loose', 'Loose with icon', 'Loose, long value', 'Loose with error', 'Loose, disabled', 'Loose in a row', 'Loose hover', 'Loose pressed', 'Loose focus'],
		checks: {
			'Empty': '.t-field > .t-label ~ .t-select.is-empty > select.t-input ~ .t-select-down',
			'With value': '.t-select:not(.is-empty) > select.t-input',
			'With icon': '.t-select.has-icon > .t-select-sign',
			'Optional, with help': '.t-field:has(.t-label-opt):has(.t-help) select.t-input',
			'With error': '.t-field:has(select.t-input.is-error) .t-help--error > .t-ico',
			'Checking': '.t-field:has(select.t-input) .t-help--info > .t-ico',
			'Success': '.t-field:has(select.t-input.is-ok) .t-help--success > .t-ico',
			'Disabled': '.t-select > select.t-input:disabled',
			'No options': '.t-select.is-empty > select.t-input:disabled',
			'Hover': '.t-select > select.t-input.is-hover',
			'Pressed': '.t-select > select.t-input.is-active',
			'Focus': '.t-select > select.t-input.is-focus',
			'Loose': '.t-select--compact > select[aria-label]:not(.t-input)',
			'Loose with icon': '.t-select--compact.has-icon > .t-select-sign',
			'Loose, long value': '.t-select--compact > select',
			'Loose with error': '.t-select--compact > select.is-error[aria-invalid="true"]',
			'Loose, disabled': '.t-select--compact > select:disabled',
			'Loose in a row': '.t-group > .t-line > .t-select--compact:last-child',
			'Loose hover': '.t-select--compact > select.is-hover',
			'Loose pressed': '.t-select--compact > select.is-active',
			'Loose focus': '.t-select--compact > select.is-focus'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Select from '../../../components/Select/Select.svelte';

	const BELL = 'M160-200v-80h80v-280q0-83 50-147.5T420-792v-28q0-25 17.5-42.5T480-880q25 0 42.5 17.5T540-820v28q80 20 130 84.5T720-560v280h80v80H160Zm320-300Zm0 420q-33 0-56.5-23.5T400-160h160q0 33-23.5 56.5T480-80ZM320-280h320v-280q0-66-47-113t-113-47q-66 0-113 47t-47 113v280Z';
	const MAIL = 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z';
	const ways = [{ value: 'notice', label: 'Notificación', icon: BELL }, { value: 'mail', label: 'Correo', icon: MAIL }];
	const field = { label: 'Enviar el resumen', options: [{ value: 'day', label: 'Cada día' }, { value: 'week', label: 'Cada semana' }, { value: 'month', label: 'Cada mes' }] };
	const loose = { ...field, compact: true, value: 'week' };
	const LONG = [{ value: 'any', label: 'Cuando cambie algo en cualquiera de los lugares que sigo' }];
	/** A state of the pointer or the keyboard, held as the gallery of every control does. */
	const held = (name: string) => (node: HTMLElement) => node.querySelector('select')!.classList.add(name);
</script>

<State name="Empty"><Select {...field} /></State>
<State name="With value"><Select {...field} value="week" /></State>
<State name="With icon"><Select label="Avisarme por" options={ways} value="mail" /></State>
<State name="Optional, with help"><Select {...field} optional="opcional" help="Puedes cambiarlo después." /></State>
<State name="With error"><Select {...field} error="Elige cada cuándo." submitted /></State>
<State name="Checking"><Select {...field} value="week" checking="Guardando…" /></State>
<State name="Success"><Select {...field} value="week" success="El próximo sale el lunes." /></State>
<State name="Disabled"><Select {...field} value="week" disabled /></State>
<State name="No options"><Select label="Sucursal" options={[]} emptyLabel="Aún no hay sucursales" /></State>
<State name="Hover"><div {@attach held('is-hover')}><Select {...field} value="week" /></div></State>
<State name="Pressed"><div {@attach held('is-active')}><Select {...field} value="week" /></div></State>
<State name="Focus"><div {@attach held('is-focus')}><Select {...field} value="week" /></div></State>
<State name="Loose"><Select {...loose} /></State>
<State name="Loose with icon"><Select {...loose} icon={BELL} /></State>
<State name="Loose, long value"><Select compact label="Avisar" options={LONG} value="any" /></State>
<State name="Loose with error"><Select {...loose} error="No se guardó. Elige otra vez." /></State>
<State name="Loose, disabled"><Select {...loose} disabled /></State>
<State name="Loose in a row"><div class="t-group"><div class="t-line"><span>Resumen <small>Llega a tu correo.</small></span><Select {...loose} /></div></div></State>
<State name="Loose hover"><div {@attach held('is-hover')}><Select {...loose} /></div></State>
<State name="Loose pressed"><div {@attach held('is-active')}><Select {...loose} /></div></State>
<State name="Loose focus"><div {@attach held('is-focus')}><Select {...loose} /></div></State>
