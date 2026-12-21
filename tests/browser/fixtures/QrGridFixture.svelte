<script lang="ts">
	import qrcode from 'qrcode-generator';

	// A grid of three small QR tiles, each with its name under it, in the 16 margin of a phone
	let { theme = 'light' }: { theme?: string } = $props();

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

	const tiles = ['Lugar 1', 'Lugar 2', 'Lugar 3'].map((name, i) => ({ name, qr: draw(`https://negocio.ejemplo/lugar/${i + 1}`) }));
</script>

<div class="telar" data-theme={theme} id="box" style="box-sizing:border-box;width:390px;padding:16px">
	<div class="t-qrgrid" id="grid">
		{#each tiles as t (t.name)}
			<figure>
				<div class="t-qrtile t-qrtile--small">
					<svg class="t-qr" viewBox="0 0 {t.qr.size} {t.qr.size}" shape-rendering="crispEdges" role="img" aria-label="QR de {t.name}"><g style="fill:var(--tinta)"><path d={t.qr.d} /></g></svg>
				</div>
				<figcaption>{t.name}</figcaption>
			</figure>
		{/each}
	</div>
</div>
