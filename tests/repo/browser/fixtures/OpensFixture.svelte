<script lang="ts">
	import '../../../../components/shared/hold.js';
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" style="display:flex;flex-direction:column;gap:24px">
		<div class="t-field" id="pay">
			<span class="t-label">Forma de pago</span>
			<div class="t-opens" id="card">
				<label class="t-choice"><input type="radio" class="t-radio" name="pay" value="card" /><span>Tarjeta</span></label>
				<div class="t-opens-fields">
					<fieldset>
						<div class="t-field"><label class="t-label" for="number">Número</label><input id="number" class="t-input" name="number" value="4111" /></div>
					</fieldset>
				</div>
			</div>
			<div class="t-opens" id="transfer">
				<label class="t-choice"><input type="radio" class="t-radio" name="pay" value="transfer" /><span>Transferencia</span></label>
				<div class="t-opens-fields">
					<fieldset>
						<div class="t-field"><label class="t-label" for="clabe">CLABE</label><input id="clabe" class="t-input" name="clabe" value="0021" /></div>
					</fieldset>
				</div>
			</div>
			<label class="t-choice" id="cash"><input type="radio" class="t-radio" name="pay" value="cash" /><span>Efectivo</span></label>
		</div>
		<div class="t-field" id="switches">
			<div class="t-opens" id="invoice">
				<label class="t-line"><span>Factura</span><input class="t-switch" type="checkbox" role="switch" name="invoice" /></label>
				<div class="t-opens-fields">
					<fieldset>
						<div class="t-field"><label class="t-label" for="rfc">RFC</label><input id="rfc" class="t-input" name="rfc" value="XAXX010101000" /></div>
					</fieldset>
				</div>
			</div>
			<div class="t-opens" id="note">
				<label class="t-line"><span>Nota</span><input class="t-switch" type="checkbox" role="switch" name="note" /></label>
				<div class="t-opens-fields">
					<fieldset>
						<div class="t-field"><label class="t-label" for="text">Texto</label><input id="text" class="t-input" name="text" value="hola" /></div>
					</fieldset>
				</div>
			</div>
		</div>
	</form>
</div>
