<script lang="ts" module>
	/** The QRs already warned about, by their label. */
	const told = new Set<string>();
</script>

<script lang="ts">
	import '../shared/hold.js';
	import qrcode from 'qrcode-generator';
	import { mode } from '../shared/deprecated';

	interface Props {
		/** The text or the link that a camera reads. Empty, or longer than a QR holds, draws nothing. */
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
		if (!value) return;
		const code = qrcode(0, correction);
		code.addData(utf8(value));
		try {
			code.make();
		} catch {
			// The library throws only when the value is longer than the largest QR
			if (mode.development && !told.has(label)) {
				told.add(label);
				console.warn(`QrCode: the value of «${label}» does not fit in a QR at correction ${correction}, so nothing is drawn. Use a short link.`);
			}
			return;
		}
		const side = code.getModuleCount();
		let d = '';
		for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
		return { side, d };
	});
</script>

{#if qr}
	<div class={['t-qrtile', size === 'small' && 't-qrtile--small']}>
		<svg class="t-qr" viewBox="0 0 {qr.side} {qr.side}" shape-rendering="crispEdges" role="img" aria-label={label}>
			<g style="fill:var(--tinta)"><path d={qr.d} /></g>
		</svg>
	</div>
{/if}
