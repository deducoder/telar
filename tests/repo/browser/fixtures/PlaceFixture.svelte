<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();

	const call = 'M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12Z';
	const pin = 'M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z';
	/** One place for each case: what it has, and the state its first button is drawn in. */
	const places = [
		{ id: 'full', address: 'Calle Uno 210, Centro', reference: 'Portón verde, junto a la esquina', phone: '555 123 4567', calls: true, locates: true },
		{ id: 'hover', address: 'Calle Uno 210, Centro', reference: 'Portón verde, junto a la esquina', phone: '555 123 4567', calls: true, locates: true, first: 'is-hover' },
		{ id: 'pressed', address: 'Calle Uno 210, Centro', reference: 'Portón verde, junto a la esquina', phone: '555 123 4567', calls: true, locates: true, first: 'is-active' },
		{ id: 'locates', address: 'Calle Real 12, Centro', locates: true },
		{ id: 'calls', address: 'Calle Real 12, Centro', phone: '555 123 4567', calls: true },
		{ id: 'no-reference', address: 'Calle Uno 210, Centro', phone: '555 123 4567', calls: true, locates: true },
		{ id: 'bare', address: 'Calle Uno 210, Centro', reference: 'Portón verde, junto a la esquina', phone: '555 123 4567' }
	];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px;display:flex;flex-direction:column;gap:32px">
	{#each places as place (place.id)}
		<div class="t-place" id={place.id}>
			<div class="t-place-text">
				<span>{place.address}</span>
				{#if place.reference}<small>{place.reference}</small>{/if}
				{#if place.phone}<small>{place.phone}</small>{/if}
			</div>
			{#if place.calls || place.locates}
				<div class="t-decide">
					{#if place.calls}<a class={['t-btn', 't-btn--text', 't-btn--small', place.first]} href="tel:5551234567"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={call} /></svg>Llamar</a>{/if}
					{#if place.locates}<a class={['t-btn', 't-btn--text', 't-btn--small', !place.calls && place.first]} href="https://maps.example/calle-uno-210"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={pin} /></svg>Ver ubicación</a>{/if}
				</div>
			{/if}
		</div>
	{/each}
</div>
