<script lang="ts" module>
	export const piece = {
		title: 'Field',
		board: 'Field',
		states: [
			'Default',
			'Focus',
			'With value',
			'Optional, with its count',
			'With error',
			'Checking',
			'With success',
			'Disabled',
			'With icon',
			'With prefix',
			'With unit',
			'With end button',
			'Amount',
			'Percentage',
			'Search',
			'Password',
			'With help',
			'With an action on its label'
		],
		checks: {
			'Default': '.t-field label.t-label + .t-affix > input.t-input:not(.is-focus):not(.is-error):not(:disabled)',
			'Focus': 'input.t-input.is-focus',
			'With value': '.t-field input.t-input:not(:placeholder-shown)',
			'Optional, with its count': '.t-field:has(.t-label-opt) .t-field-foot > .t-help:last-child',
			'With error': '.t-field:has(input.t-input.is-error[aria-invalid="true"]) .t-help--error > .t-ico',
			'Checking': '.t-field .t-help--info > .t-ico--running',
			'With success': '.t-field:has(input.t-input.is-ok) .t-help--success > .t-ico',
			'Disabled': 'input.t-input:disabled',
			'With icon': '.t-affix > .t-ico + input.t-input',
			'With prefix': '.t-affix > .pre + input.t-input',
			'With unit': '.t-affix > input.t-input ~ .suf',
			'With end button': '.t-affix--end input.t-input ~ button.t-fieldbtn[aria-label]',
			'Amount': '.t-affix:has(> .pre):has(> .suf) > input[inputmode="decimal"]',
			'Percentage': '.t-affix:has(> .suf) > input[inputmode="numeric"]',
			'Search': 'input[type="search"] ~ button.t-fieldbtn:not(.is-out)',
			'Password': 'input[type="password"] ~ button.t-fieldbtn .t-swap',
			'With help': '.t-help:not(.t-help--error)',
			'With an action on its label': '.t-field > .t-label-row > .t-label + .t-btn--text[aria-label]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Field from '../../../components/Field/Field.svelte';

	const PLACE =
		'M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z';
	const RENEW =
		'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z';
</script>

<State name="Default"><Field label="Nombre" placeholder="Elemento uno" help="Como quieres que aparezca." /></State>
<!-- The focus of the pointer is drawn with its class: the page can only focus one field -->
<State name="Focus"><div class="t-field"><label class="t-label" for="f-focus">Nombre</label><input id="f-focus" class="t-input is-focus" placeholder="Elemento uno" /></div></State>
<State name="With value"><Field label="Nombre" placeholder="Nombre" value="Elemento uno" /></State>
<State name="Optional, with its count"><Field label="Apodo" optional="opcional" help="Lo ven los demás." maxlength={20} count={(written, max) => `${written} de ${max}`} value="Anita" /></State>
<State name="With error"><Field label="Correo" type="email" value="correo@" error="Falta el dominio del correo." submitted /></State>
<State name="Checking"><Field label="Código" value="MURAL-27" checking="Revisando el código…" /></State>
<State name="With success"><Field label="Código" value="MURAL-27" success="Tienes 10 % de descuento." /></State>
<State name="Disabled"><Field label="Nombre" value="Elemento uno" disabled /></State>
<State name="With icon"><Field label="Dirección" icon={PLACE} placeholder="Calle y número" /></State>
<State name="With prefix"><Field label="Celular" type="tel" prefix="+52" value="55 1234 5678" /></State>
<State name="With unit"><Field label="Peso" type="number" suffix="kg" decimals={1} value={2.5} /></State>
<State name="With end button"><Field label="Código" value="MURAL-27" action={{ icon: RENEW, label: 'Generar otro código', onclick: () => {} }} /></State>
<State name="Amount"><Field label="Monto" type="money" currency="USD" showCurrency value={1250} /></State>
<State name="Percentage"><Field label="Descuento" type="percent" value={15} /></State>
<State name="Search"><Field label="Buscar" type="search" value="mural" /></State>
<State name="Password"><Field label="Contraseña" type="password" value="secreto123" /></State>
<State name="With help"><div class="t-field"><label class="t-label" for="f-help">Notas internas</label><input id="f-help" class="t-input" /><p class="t-help">Solo las ve tu equipo.</p></div></State>
<State name="With an action on its label"><div class="t-field" style="width:100%"><div class="t-label-row"><label class="t-label" for="f-action">Correo</label><button type="button" class="t-btn t-btn--text t-btn--small" aria-label="Quitar correo">Quitar</button></div><input id="f-action" class="t-input" type="email" value="hola@ejemplo.com" /></div></State>
