<script lang="ts">
	import '../shared/hold.js';
	import qrcode from 'qrcode-generator';

	interface Props {
		/** The text or the link that a camera reads. */
		value: string;
		/** What a screen reader hears: where the QR leads or what it is for. */
		label: string;
		/** How much of the QR may be scratched or covered and still be read, from `L` to `H`. The more it takes, the smaller its squares. */
		correction?: 'L' | 'M' | 'Q' | 'H';
		/** 200 on the outside, or 160 with `small`. */
		size?: 'normal' | 'small';
	}

	let { value, label, correction = 'M', size = 'normal' }: Props = $props();

	/** The library keeps one byte of each character, which breaks an accent: it gets the bytes of UTF-8, one per character. */
	const utf8 = (text: string) => Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join('');

	const qr = $derived.by(() => {
		const code = qrcode(0, correction);
		code.addData(utf8(value));
		code.make();
		const side = code.getModuleCount();
		let d = '';
		for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
		return { side, d };
	});
</script>

<div class={['t-qrtile', size === 'small' && 't-qrtile--small']}>
	<svg class="t-qr" viewBox="0 0 {qr.side} {qr.side}" shape-rendering="crispEdges" role="img" aria-label={label}>
		<g style="fill:var(--tinta)"><path d={qr.d} /></g>
	</svg>
</div>
