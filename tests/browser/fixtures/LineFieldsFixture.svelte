<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<div class="t-group" id="group">
		<label class="t-line" id="card"><span>Tarjeta</span><input type="radio" class="t-radio" name="pay" value="card" checked /></label>
		<div class="t-line-fields" id="card-fields">
			<fieldset>
				<div class="t-field" id="number"><label class="t-label" for="number-input">Número</label><input id="number-input" class="t-input" name="number" /></div>
			</fieldset>
		</div>
		<label class="t-line" id="transfer"><span>Transferencia</span><input type="radio" class="t-radio" name="pay" value="transfer" /></label>
		<div class="t-line-fields" id="transfer-fields">
			<fieldset>
				<div class="t-field" id="clabe"><label class="t-label" for="clabe-input">CLABE</label><input id="clabe-input" class="t-input" name="clabe" /></div>
			</fieldset>
		</div>
		<label class="t-line" id="cash"><span>Efectivo</span><input type="radio" class="t-radio" name="pay" value="cash" /></label>
	</div>
</div>
