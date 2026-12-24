import qrcode from 'qrcode-generator';

/** The squares of a QR: `side` of them on each edge, and `d`, the path that fills the dark ones. Throws when `data`, one byte per character, is longer than the largest QR. */
export function drawQr(data: string, correction: 'L' | 'M' | 'Q' | 'H'): { side: number; d: string } {
	const code = qrcode(0, correction);
	code.addData(data);
	code.make();
	const side = code.getModuleCount();
	let d = '';
	for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
	return { side, d };
}
