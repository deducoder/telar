<div style="display:flex;flex-direction:column;gap:8px">
	{#each [1, 2] as n (n)}
		<div class="t-card t-card--compact">
			<div class="t-card-head"><div><h4>Contacto {n}</h4></div></div>
			<div class="t-field">
				<label class="t-label" for="fc-name-{n}">Nombre</label>
				<input id="fc-name-{n}" class="t-input" placeholder="Elemento {n}" />
			</div>
			<div class="t-field">
				<label class="t-label" for="fc-phone-{n}">Teléfono</label>
				<input id="fc-phone-{n}" class="t-input" inputmode="tel" placeholder="000 000 0000" />
			</div>
		</div>
	{/each}
</div>
