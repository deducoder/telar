<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();

	const pin = 'M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px;display:flex;flex-direction:column;gap:32px">
	<div id="aligned">
		<p class="text">Calle Uno 210, Centro</p>
		<button type="button" class="t-btn t-btn--text t-btn--flush">Quitar</button>
	</div>
	<div id="aligned-icon">
		<p class="text">Calle Uno 210, Centro</p>
		<a class="t-btn t-btn--text t-btn--flush" href="https://maps.example/calle-uno-210"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={pin} /></svg>Ver ubicación</a>
	</div>
	<div id="aligned-small">
		<p class="text">Calle Uno 210, Centro</p>
		<button type="button" class="t-btn t-btn--text t-btn--small t-btn--flush">Quitar</button>
	</div>
	<div id="aligned-column" style="display:flex;flex-direction:column">
		<p class="text">Calle Uno 210, Centro</p>
		<button type="button" class="t-btn t-btn--text t-btn--flush">Quitar</button>
	</div>
	<div id="centered-block">
		<p class="text">Pan suave con costra de vainilla, horneado cada mañana.</p>
		<button type="button" class="t-btn t-btn--text t-btn--center">Preguntar</button>
	</div>
	<div id="centered-column" style="display:flex;flex-direction:column;align-items:flex-start">
		<p class="text">Pan suave con costra de vainilla, horneado cada mañana.</p>
		<button type="button" class="t-btn t-btn--text t-btn--center">Preguntar</button>
	</div>
</div>
