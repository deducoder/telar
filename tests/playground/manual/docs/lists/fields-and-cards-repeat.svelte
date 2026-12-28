<script lang="ts">
	import Card from '../../../../../components/Card/Card.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:8px">
	{#each [1, 2] as n (n)}
		<Card title="Contacto {n}">
			<div class="t-field">
				<label class="t-label" for="fc-name-{n}">Nombre</label>
				<input id="fc-name-{n}" class="t-input" placeholder="Elemento {n}" />
			</div>
			<div class="t-field">
				<label class="t-label" for="fc-phone-{n}">Teléfono</label>
				<input id="fc-phone-{n}" class="t-input" inputmode="tel" placeholder="000 000 0000" />
			</div>
		</Card>
	{/each}
</div>
