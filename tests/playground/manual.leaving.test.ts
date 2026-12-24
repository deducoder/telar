// What leaves Telar in v0.16.0 says so where the manual shows it, and nowhere else
import { describe, expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';

const pages = import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' });

const told = Object.entries(pages)
	.filter(([, docs]) => docs)
	.flatMap(([file, docs]) =>
		docs.sections.flatMap((section) =>
			section.blocks.flatMap((block) => (block.type === 'text' && block.text.includes('v0.16.0') ? [[file.slice('./manual/docs/'.length, -'.ts'.length), section.id, block.text]] : []))
		)
	);

describe('the manual says what leaves in v0.16.0', () => {
	it('in the section that shows each piece and each selling style, with what replaces it', () => {
		expect(told.sort(([a], [b]) => a.localeCompare(b))).toEqual([
			['code-display', 'code-display', "<code>CodeDisplay</code> se quita en la v0.16.0: usa <code>QrCode</code> y <code>CopyButton</code>, que tienen su página. Mientras tanto funciona igual."],
			['code-display', 'code-display-in-a-box', "La tarjeta de recompensa (<code>CodeDisplay</code> con <code>title</code>) se quita en la v0.16.0. Mientras tanto funciona igual."],
			['code-display', 'without-a-code', "<code>StampCard</code> se quita en la v0.16.0. Mientras tanto funciona igual."],
			['code-display', 'wallet-button', "<code>WalletButton</code> se quita en la v0.16.0. Mientras tanto funciona igual."],
			['inputs', 'editable-list', "<code>SecondLanguageList</code> se quita en la v0.16.0: usa <code>Field</code>, que tiene su página. Mientras tanto funciona igual."],
			['lists', 'row', "La fila que vende (<code>t-row--sell</code>) se quita en la v0.16.0. Mientras tanto se ve igual."],
			['navigation', 'header', "<code>PubHead</code> se quita en la v0.16.0. Mientras tanto funciona igual."],
			['photo-cards', 'grid', "La tarjeta que vende en cuadrícula, grande y horizontal (<code>t-card--sell</code>) y su rejilla (<code>t-cardgrid</code>) se quitan en la v0.16.0. Mientras tanto se ven igual."],
			['photo-cards', 'price-in-the-detail', "<code>t-detail-price</code> se quita en la v0.16.0. Mientras tanto se ve igual."],
			['qr-code', 'size', "La rejilla <code>t-qrgrid</code> se quita en la v0.16.0. Mientras tanto se ve igual. <code>t-qrtile</code> tampoco se escribe a mano: usa <code>QrCode</code>, que tiene su página y la sigue dibujando. Como clase de tu marcado se quita en la v0.16.0."],
			['scanner', 'scanner', "<code>Scanner</code> se quita en la v0.16.0. Mientras tanto funciona igual."],
			['surfaces', 'overview-card', "<code>OverviewCard</code> se quita en la v0.16.0: usa <code>Card</code> y <code>Figures</code>, que tienen su página. Mientras tanto funciona igual."],
			['tracker', 'tracker-compact', "<code>Tracker</code> se quita en la v0.16.0: usa <code>Steps</code>, que tiene su página. Mientras tanto funciona igual."]
		]);
	});
});
