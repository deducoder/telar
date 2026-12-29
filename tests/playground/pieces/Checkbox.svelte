<script lang="ts" module>
	export const piece = {
		title: 'Checkbox',
		board: 'Checkbox',
		states: [
			'Default',
			'Checked',
			'With second line',
			'With links',
			'With help',
			'With error',
			'Disabled',
			'Checked disabled'
		],
		checks: {
			'Default': '.t-field > .t-checkline > .t-check:not(:checked):not(:disabled)',
			'Checked': '.t-checkline > .t-check:checked',
			'With second line': '.t-checkline small',
			'With links': '.t-checkline a.t-link--inline',
			'With help': '.t-field-foot .t-help:not(.t-help--error)',
			'With error': '.t-field:has(.t-check[aria-invalid="true"]) .t-help--error > .t-ico',
			'Disabled': '.t-checkline.is-off:has(small) > .t-check:disabled:not(:checked)',
			'Checked disabled': '.t-checkline.is-off > .t-check:disabled:checked'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Link from '../../../components/Link/Link.svelte';
	import Checkbox from '../../../components/Checkbox/Checkbox.svelte';
</script>

<State name="Default"><Checkbox label="Quiero recibir el resumen por correo." /></State>
<State name="Checked"><Checkbox label="Quiero recibir el resumen por correo." checked /></State>
<State name="With second line"><Checkbox label="Guardar mis datos" detail="Para no escribirlos la próxima vez." /></State>
<State name="With links"><Checkbox label="Acepto los términos y el aviso de privacidad.">Acepto los <Link inline href="#terms">términos</Link> y el <Link inline href="#privacy">aviso de privacidad</Link>.</Checkbox></State>
<State name="With help"><Checkbox label="Guardar mis datos" help="Puedes borrarlos cuando quieras." /></State>
<State name="With error"><Checkbox label="Acepto los términos y el aviso de privacidad." error="Acepta los términos para seguir." submitted /></State>
<State name="Disabled"><Checkbox label="Compartir con mi equipo" detail="Primero invita a alguien." disabled /></State>
<State name="Checked disabled"><Checkbox label="Compartir con mi equipo" detail="Lo decide quien administra la cuenta." checked disabled /></State>
