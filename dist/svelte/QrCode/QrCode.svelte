<script lang="ts">
	import '../shared/hold.js';
	import qrcode from 'qrcode-generator';

	interface Props {
		/** The text or the link that a camera reads. */
		value: string;
		/** What a screen reader hears: where the QR leads or what it is for. */
		label: string;
	}

	let { value, label }: Props = $props();

	/** The library keeps one byte of each character, which breaks an accent: it gets the bytes of UTF-8, one per character. */
	const utf8 = (text: string) => Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join('');

	const qr = $derived.by(() => {
		const code = qrcode(0, 'M');
		code.addData(utf8(value));
		code.make();
		const size = code.getModuleCount();
		let d = '';
		for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
		return { size, d };
	});
</script>

<div class="t-qrtile">
	<svg class="t-qr" viewBox="0 0 {qr.size} {qr.size}" shape-rendering="crispEdges" role="img" aria-label={label}>
		<g style="fill:var(--tinta)"><path d={qr.d} /></g>
	</svg>
</div>
