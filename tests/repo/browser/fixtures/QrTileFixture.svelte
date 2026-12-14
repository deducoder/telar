<script lang="ts">
	import qrcode from 'qrcode-generator';

	let { theme = 'light' }: { theme?: string } = $props();
	void theme;

	/** The QR of a value, drawn as CodeDisplay draws it. */
	function draw(value: string) {
		const code = qrcode(0, 'M');
		code.addData(value);
		code.make();
		const size = code.getModuleCount();
		let d = '';
		for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
		return { size, d };
	}

	const tiles = [
		{ id: 'big', value: 'https://negocio.ejemplo/mesa/1', small: false },
		{ id: 's1', value: 'https://negocio.ejemplo/mesa/2', small: true },
		{ id: 's2', value: 'https://negocio.ejemplo/mesa/3', small: true }
	].map((tile) => ({ ...tile, qr: draw(tile.value) }));
</script>

{#snippet tile(t: (typeof tiles)[number])}
	<div class={['t-qrtile', t.small && 't-qrtile--small']} id={t.id} data-value={t.value}>
		<svg class="t-qr" viewBox="0 0 {t.qr.size} {t.qr.size}" shape-rendering="crispEdges" role="img" aria-label="QR"><g style="fill:var(--tinta)"><path d={t.qr.d} /></g></svg>
	</div>
{/snippet}

<!-- The tile of 200 and two small tiles in a row 16 apart, in the 16 margin of a screen -->
<div style="padding:16px;display:flex;flex-direction:column;gap:24px">
	{@render tile(tiles[0])}
	<div id="row" style="display:flex;gap:16px">
		{@render tile(tiles[1])}
		{@render tile(tiles[2])}
	</div>
</div>
