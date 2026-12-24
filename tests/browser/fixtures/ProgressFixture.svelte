<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Progress from '../../../components/Progress/Progress.svelte';

	let { theme = 'light', start = '{"value":64,"valueLabel":"64 %"}' }: { theme?: string; start?: string } = $props();

	// svelte-ignore state_referenced_locally
	let now = $state<Partial<ComponentProps<typeof Progress>>>(JSON.parse(start));
	// The test moves it on, as a product does
	(window as unknown as { __go: (next: typeof now) => void }).__go = (next) => (now = next);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);max-width:328px;padding:16px;display:flex;flex-direction:column;gap:24px">
	<div id="piece"><Progress label="Subiendo 3 fotos" {...now} /></div>
	<div id="done"><Progress label="3 fotos" value={100} valueLabel="Listo" /></div>
	<div id="failed"><Progress label="Subiendo 3 fotos" value={64} error="Se detuvo" /></div>
	<div id="long"><Progress label="Subiendo las fotos de la visita al taller de la semana pasada" value={64} valueLabel="64 %" /></div>
	<div id="long-error"><Progress label="Subiendo 3 fotos" value={64} error="Se perdió la conexión. Revisa tu red." /></div>
	<div id="group" class="t-meters"><Progress label="Fotos" value={100} valueLabel="Listo" /><Progress label="Notas" value={10} error="Se detuvo" /><Progress label="Archivos" value={30} valueLabel="30 %" /></div>
	<div id="four"><Progress label="4 fotos" value={4} max={4} valueLabel="Listo" /></div>
	<div id="word"><Progress label="Subiendo 3 fotos" value={64} valueLabel={"a".repeat(80)} /><Progress label="Subiendo 3 fotos" value={64} error={"a".repeat(80)} /></div>
	<div id="nameless" class="t-meters"><Progress label="Notas" value={30} /><Progress label="Archivos" value={null} /><Progress label="Fotos" value={30} valueLabel="30 %" /></div>
</div>
