<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<label class="t-checkline" id="one"><input type="checkbox" class="t-check" /><span>Quiero recibir la factura por correo.</span></label>
	<label class="t-checkline" id="two"><input type="checkbox" class="t-check" /><span>Guardar mis datos<small>Para no escribirlos la próxima vez.</small></span></label>
	<label class="t-checkline is-off" id="off"><input type="checkbox" class="t-check" disabled /><span>Pagar en partes<small>Disponible desde $500.</small></span></label>
</div>
