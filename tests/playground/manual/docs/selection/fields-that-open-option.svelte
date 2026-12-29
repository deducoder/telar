<div class="t-field w328">
	<span class="t-label">Forma de pago</span>
	<div class="t-opens">
		<label class="t-choice">
			<input type="radio" class="t-radio" name="pago" value="tarjeta" checked />
			<span>Tarjeta</span>
		</label>
		<div class="t-opens-fields">
			<fieldset>
				<div class="t-field">
					<label class="t-label" for="opens-number">Número de tarjeta</label>
					<input id="opens-number" class="t-input" name="numero" inputmode="numeric" />
				</div>
			</fieldset>
		</div>
	</div>
	<div class="t-opens">
		<label class="t-choice">
			<input type="radio" class="t-radio" name="pago" value="transferencia" />
			<span>Transferencia</span>
		</label>
		<div class="t-opens-fields">
			<fieldset>
				<div class="t-field">
					<label class="t-label" for="opens-clabe">CLABE</label>
					<input id="opens-clabe" class="t-input" name="clabe" inputmode="numeric" />
				</div>
			</fieldset>
		</div>
	</div>
	<label class="t-choice">
		<input type="radio" class="t-radio" name="pago" value="efectivo" />
		<span>Efectivo</span>
	</label>
</div>

<style>
	.w328{ max-width:328px}
</style>
