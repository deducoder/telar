import qrcode from 'qrcode-generator';

/** The library keeps one byte of each character, which breaks an accent: it gets the bytes of UTF-8, one per character. */
const utf8 = (text: string) => Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join('');

/** The squares of the QR of a text: `side` of them on each edge, and `d`, the path that fills the dark ones. Throws when the text is longer than the largest QR. */
export function drawQr(text: string, correction: 'L' | 'M' | 'Q' | 'H'): { side: number; d: string } {
	const code = qrcode(0, correction);
	code.addData(utf8(text));
	code.make();
	const side = code.getModuleCount();
	let d = '';
	for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
	return { side, d };
}
