<script lang="ts" module>
	export const piece = {
		title: 'Place',
		board: '09b Detail sheet',
		states: ['Two actions', 'One action', 'No reference', 'No actions'],
		checks: {
			'Two actions': '.t-place > .t-decide > .t-btn--text.t-btn--small + .t-btn--text.t-btn--small',
			'One action': '.t-place > .t-decide > .t-btn--text.t-btn--small:only-child',
			'No reference': '.t-place-text > span + small:last-child',
			'No actions': '.t-place > .t-place-text:only-child'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';

	const call = 'M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12Z';
	const pin = 'M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z';
</script>

{#snippet callBtn()}<a class="t-btn t-btn--text t-btn--small" href="tel:5551234567"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={call} /></svg>Llamar</a>{/snippet}
{#snippet pinBtn()}<a class="t-btn t-btn--text t-btn--small" href="https://maps.example/calle-uno-210"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={pin} /></svg>Ver ubicación</a>{/snippet}

<State name="Two actions"><div class="t-place"><div class="t-place-text"><span>Calle Uno 210, Centro</span><small>Portón verde, junto a la esquina</small><small>555 123 4567</small></div><div class="t-decide">{@render callBtn()}{@render pinBtn()}</div></div></State>
<State name="One action"><div class="t-place"><div class="t-place-text"><span>Calle Real 12, Centro</span></div><div class="t-decide">{@render pinBtn()}</div></div></State>
<State name="No reference"><div class="t-place"><div class="t-place-text"><span>Calle Uno 210, Centro</span><small>555 123 4567</small></div><div class="t-decide">{@render callBtn()}{@render pinBtn()}</div></div></State>
<State name="No actions"><div class="t-place"><div class="t-place-text"><span>Calle Uno 210, Centro</span><small>Portón verde, junto a la esquina</small><small>555 123 4567</small></div></div></State>
