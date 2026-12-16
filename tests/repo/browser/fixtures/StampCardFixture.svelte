<script lang="ts">
	import CodeDisplay from '../../../../components/CodeDisplay/CodeDisplay.svelte';
	import StampCard from '../../../../components/StampCard/StampCard.svelte';

	// `logo` is `opaque` or `clear`: a logo with a solid background or a transparent one
	let { theme = 'light', earned = '4', paused = '', logo = '' }: { theme?: string; earned?: string; paused?: string; logo?: string } = $props();
	const LOGOS: Record<string, string> = {
		opaque: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="#24402f"/><circle cx="100" cy="50" r="30" fill="#e8c46b"/></svg>'),
		clear: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="20" fill="#c0562b"/></svg>')
	};
	const card = $derived({
		title: 'Premio de ejemplo',
		progress: paused ? 'En pausa' : `${earned} de 10 · te faltan ${10 - Number(earned)}`,
		paused: !!paused,
		stamps: { total: 10, earned: Number(earned), label: `${earned} de 10 sellos` },
		logo: logo ? { src: LOGOS[logo], alt: 'Café La Esquina' } : undefined
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<div id="plain"><StampCard {...card} /></div>
	<div id="coded"><CodeDisplay {...card} value="7F3K" label="Muéstralo al pagar" qrLabel="QR" copyLabel="Copiar" /></div>
</div>
