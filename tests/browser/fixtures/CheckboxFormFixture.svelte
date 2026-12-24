<script lang="ts">
	import Checkbox from '../../../components/Checkbox/Checkbox.svelte';

	let { theme = 'light', submitted = '' }: { theme?: string; submitted?: string } = $props();
	let invoice = $state(true);
	let terms = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<Checkbox id="invoice" name="factura" label="Quiero recibir la factura por correo." bind:checked={invoice} />
		<Checkbox id="terms" name="terminos" value="si" label="Acepto los términos y el aviso de privacidad." error="Acepta los términos para seguir." submitted={!!submitted} bind:checked={terms}>
			Acepto los <a class="t-link t-link--inline" id="link" href="#terms">términos</a> y el aviso de privacidad.
		</Checkbox>
		<Checkbox id="save" name="guardar" label="Guardar mis datos" detail="Para no escribirlos la próxima vez." help="Puedes borrarlos cuando quieras." />
		<Checkbox id="parts" name="partes" label="Pagar en partes" detail="Disponible desde $500." disabled />
		<button type="submit" class="t-btn" id="send">Guardar</button>
	</form>
	<output id="value">{invoice} {terms}</output>
</div>
